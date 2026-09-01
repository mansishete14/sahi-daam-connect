import { createFileRoute, Link } from "@tanstack/react-router";
import { Activity, ArrowRight, Bell, Coffee, Loader2, Radio, Users } from "lucide-react";

import { SectionTitle } from "@/components/farmer/FarmerShell";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useStore } from "@/lib/app-store";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/app/queue")({
  head: () => ({
    meta: [
      { title: "Live Procurement Queue — SAHI DAAM" },
      {
        name: "description",
        content:
          "See who is being served right now, your position in the queue and exactly when to leave for the procurement centre.",
      },
      { property: "og:title", content: "Live Procurement Queue — SAHI DAAM" },
      {
        property: "og:description",
        content: "Live token queue with smart arrival guidance so farmers never wait in line.",
      },
    ],
  }),
  component: QueuePage,
});

function QueuePage() {
  const { t } = useI18n();
  const { serving, booking, position, waitMin, centre, online } = useStore();

  const tokens = Array.from({ length: booking.token - serving + 3 }, (_, i) => serving + i).filter(
    (n) => n <= booking.token + 2,
  );
  const approaching = position <= 4;
  const progress = Math.min(100, Math.round(((10 - Math.min(position, 10)) / 10) * 100));

  return (
    <div className="space-y-5">
      <SectionTitle
        title={t("queue.title")}
        subtitle={centre.name}
        right={
          <span
            className={cn(
              "flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold",
              online ? "bg-destructive/10 text-destructive" : "bg-muted text-muted-foreground",
            )}
          >
            <Radio className={cn("size-3.5", online && "animate-pulse")} /> LIVE
          </span>
        }
      />

      <section className="surface-card field-grain p-5">
        <div className="grid grid-cols-2 gap-4">
          <Big label={t("queue.servingNow")} value={`#${serving}`} tone="muted" />
          <Big label={t("home.token")} value={`#${booking.token}`} tone="primary" />
          <Big label={t("home.position")} value={String(position)} tone="primary" />
          <Big label={t("home.waiting")} value={`${waitMin} ${t("common.minutes")}`} tone="muted" />
        </div>
        <Progress value={progress} className="mt-4 h-3 rounded-full" />
        <p className="mt-3 flex items-center gap-2 text-sm font-semibold text-success">
          <Activity className="size-4" /> {t("queue.moving")}
        </p>
      </section>

      {/* Smart arrival */}
      <section
        className={cn(
          "rounded-3xl border p-5",
          approaching
            ? "border-warning/40 bg-warning/20"
            : "border-primary/25 bg-primary-soft/50",
        )}
      >
        <div className="flex items-start gap-3">
          <span
            className={cn(
              "grid size-11 shrink-0 place-items-center rounded-2xl",
              approaching
                ? "bg-warning text-warning-foreground"
                : "bg-primary text-primary-foreground",
            )}
          >
            {approaching ? <Bell className="size-5" /> : <Coffee className="size-5" />}
          </span>
          <div className="min-w-0">
            <p className="font-display text-lg font-bold">
              {approaching ? t("queue.approaching") : t("queue.notTime")}
            </p>
            <p className="text-sm text-muted-foreground">
              {approaching
                ? t("queue.reachIn")
                : `Leave in about ${Math.max(waitMin - 25, 5)} ${t("common.minutes")} — travel time ${Math.round(centre.distanceKm * 3)} min.`}
            </p>
            {approaching && (
              <Button asChild size="lg" className="mt-3 h-12 w-full rounded-2xl font-bold">
                <Link to="/app/alert">
                  View arrival alert <ArrowRight className="size-4" />
                </Link>
              </Button>
            )}
          </div>
        </div>
      </section>

      {/* Vertical queue */}
      <section className="surface-card p-5">
        <h2 className="flex items-center gap-2 pb-4 font-display text-lg font-bold">
          <Users className="size-5 text-primary" /> Queue
        </h2>
        <ol className="relative space-y-2 pl-6">
          <span className="absolute left-2 top-2 bottom-2 w-0.5 rounded bg-border" aria-hidden />
          {tokens.map((n, i) => {
            const isYou = n === booking.token;
            const isServing = n === serving;
            const isProcessing = n === serving + 1;
            return (
              <li key={n} className="relative">
                <span
                  className={cn(
                    "absolute -left-[1.15rem] top-1/2 size-3 -translate-y-1/2 rounded-full border-2 border-card",
                    isYou
                      ? "bg-primary"
                      : isServing
                        ? "bg-success"
                        : isProcessing
                          ? "bg-warning"
                          : "bg-muted-foreground/40",
                  )}
                  aria-hidden
                />
                <div
                  className={cn(
                    "grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-2xl border px-4 py-3",
                    isYou
                      ? "border-primary bg-primary text-primary-foreground shadow-lift"
                      : isServing
                        ? "border-success/35 bg-success/10"
                        : "border-border bg-card",
                  )}
                >
                  <span className="min-w-0">
                    <span className="font-display text-xl font-extrabold">#{n}</span>
                    {isYou && (
                      <span className="ml-2 rounded-full bg-primary-foreground/20 px-2 py-0.5 text-[11px] font-bold">
                        {t("queue.you")}
                      </span>
                    )}
                  </span>
                  <span
                    className={cn(
                      "shrink-0 text-xs font-bold",
                      isYou ? "opacity-90" : "text-muted-foreground",
                    )}
                  >
                    {isServing ? (
                      t("queue.servingNow")
                    ) : isProcessing ? (
                      <span className="flex items-center gap-1">
                        <Loader2 className="size-3.5 animate-spin" /> {t("queue.processing")}
                      </span>
                    ) : isYou ? (
                      `${waitMin} ${t("common.minutes")}`
                    ) : (
                      `${t("queue.waitingLabel")} · ${(i + 1) * 6} min`
                    )}
                  </span>
                </div>
              </li>
            );
          })}
        </ol>
        <p className="mt-4 text-center text-xs text-muted-foreground">
          Queue updates automatically every few seconds (simulated for the prototype).
        </p>
      </section>
    </div>
  );
}

function Big({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone: "primary" | "muted";
}) {
  return (
    <div>
      <p className="text-[11px] font-bold uppercase tracking-wide text-muted-foreground">{label}</p>
      <p
        className={cn(
          "font-display text-3xl font-extrabold",
          tone === "primary" ? "text-primary" : "text-foreground",
        )}
      >
        {value}
      </p>
    </div>
  );
}
