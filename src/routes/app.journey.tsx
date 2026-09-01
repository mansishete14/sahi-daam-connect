import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Banknote,
  CalendarCheck,
  Check,
  Loader2,
  MapPin,
  PackageCheck,
  Route as RouteIcon,
  Scale,
  ShieldCheck,
  Users,
} from "lucide-react";

import { SectionTitle } from "@/components/farmer/FarmerShell";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useStore } from "@/lib/app-store";
import { CROPS } from "@/lib/demo-data";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/app/journey")({
  head: () => ({
    meta: [
      { title: "Today's Journey — SAHI DAAM" },
      {
        name: "description",
        content:
          "Follow your procurement like an order: slot booked, travel, GPS check-in, queue, weighing, quality check and payment.",
      },
      { property: "og:title", content: "Today's Journey — SAHI DAAM" },
      {
        property: "og:description",
        content: "Order-tracking style progress for agricultural procurement.",
      },
    ],
  }),
  component: JourneyPage,
});

const STEPS = [
  { label: "Slot Booked", icon: CalendarCheck, note: "Token generated" },
  { label: "Travel to Centre", icon: RouteIcon, note: "Smart arrival alert" },
  { label: "GPS Check-in", icon: MapPin, note: "Token activation" },
  { label: "Queue", icon: Users, note: "Live position tracking" },
  { label: "Crop Weighed", icon: Scale, note: "Weight slip generated" },
  { label: "Quality Check", icon: ShieldCheck, note: "Moisture & grade" },
  { label: "Procurement", icon: PackageCheck, note: "Officer approval" },
  { label: "Payment", icon: Banknote, note: "Bank transfer" },
];

function JourneyPage() {
  const { t, lang } = useI18n();
  const { journeyStage, checkedIn, booking, centre } = useStore();
  const stage = checkedIn ? Math.max(journeyStage, 3) : journeyStage;
  const crop = CROPS.find((c) => c.id === booking.crop)!;
  const pct = Math.round((stage / STEPS.length) * 100);

  return (
    <div className="space-y-5">
      <SectionTitle title="Today's Journey" subtitle={`${crop.emoji} ${crop[lang]} · Token #${booking.token}`} />

      <section className="surface-card field-grain p-5">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
          <p className="min-w-0 truncate text-sm font-semibold text-muted-foreground">{centre.name}</p>
          <span className="shrink-0 rounded-full bg-primary px-3 py-1 text-xs font-bold text-primary-foreground">
            {pct}% done
          </span>
        </div>
        <Progress value={pct} className="mt-3 h-3 rounded-full" />
        <p className="mt-2 text-xs text-muted-foreground">
          Currently at: <span className="font-bold text-foreground">{STEPS[Math.min(stage, STEPS.length - 1)]!.label}</span>
        </p>
      </section>

      <ol className="relative space-y-3 pl-10">
        <span className="absolute left-5 top-3 bottom-3 w-0.5 bg-border" aria-hidden />
        {STEPS.map((s, i) => {
          const done = i < stage;
          const active = i === stage;
          const Icon = s.icon;
          return (
            <li key={s.label} className="relative">
              <span
                className={cn(
                  "absolute -left-10 top-2 grid size-10 place-items-center rounded-2xl border-2 border-background",
                  done
                    ? "bg-success text-success-foreground"
                    : active
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground",
                )}
                aria-hidden
              >
                {done ? <Check className="size-5" /> : active ? <Loader2 className="size-5 animate-spin" /> : <Icon className="size-5" />}
              </span>
              <div
                className={cn(
                  "rounded-2xl border p-4",
                  active ? "border-primary bg-primary-soft/50" : "border-border bg-card",
                )}
              >
                <p className="font-display text-base font-bold">{s.label}</p>
                <p className="text-xs text-muted-foreground">
                  {done ? "Completed" : active ? "In progress" : s.note}
                </p>
              </div>
            </li>
          );
        })}
      </ol>

      <div className="grid grid-cols-2 gap-3">
        <Button asChild size="lg" className="h-13 rounded-2xl font-bold">
          <Link to="/app/queue">{t("action.liveQueue")}</Link>
        </Button>
        <Button asChild size="lg" variant="secondary" className="h-13 rounded-2xl font-bold">
          <Link to="/app/payment">{t("action.payment")}</Link>
        </Button>
      </div>
    </div>
  );
}
