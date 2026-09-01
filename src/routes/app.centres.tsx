import { createFileRoute } from "@tanstack/react-router";
import { Clock, MapPin, Sparkles, Users } from "lucide-react";
import { toast } from "sonner";

import { SectionTitle } from "@/components/farmer/FarmerShell";
import { LoadBadge } from "@/components/LoadBadge";
import { Button } from "@/components/ui/button";
import { useStore } from "@/lib/app-store";
import { CENTRES } from "@/lib/demo-data";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/app/centres")({
  head: () => ({
    meta: [
      { title: "Find Best Centre — SAHI DAAM" },
      {
        name: "description",
        content:
          "Compare nearby procurement centres by distance, live queue length and expected waiting time, with an AI recommendation.",
      },
      { property: "og:title", content: "Find Best Centre — SAHI DAAM" },
      {
        property: "og:description",
        content: "AI recommends the procurement centre with the shortest wait for you today.",
      },
    ],
  }),
  component: CentresPage,
});

function CentresPage() {
  const { t } = useI18n();
  const { booking, rerouteToCentre } = useStore();
  const best = CENTRES.reduce((a, b) => (b.waitMin < a.waitMin ? b : a));

  return (
    <div className="space-y-5">
      <SectionTitle title={t("action.findCentre")} subtitle="Nearby procurement centres" />

      <div className="rounded-3xl border-2 border-primary bg-primary-soft/50 p-5">
        <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-primary">
          <Sparkles className="size-4" /> AI Recommended
        </p>
        <p className="mt-1 font-display text-xl font-extrabold leading-snug">{best.name}</p>
        <div className="mt-3 grid grid-cols-3 gap-2">
          <Mini label="Distance" value={`${best.distanceKm} km`} />
          <Mini label="Queue" value={String(best.queue)} />
          <Mini label="Wait" value={`${best.waitMin} min`} />
        </div>
        <p className="mt-3 rounded-2xl bg-card/70 p-3 text-xs text-muted-foreground">
          “Lower queue and shorter expected waiting time.”
        </p>
        <Button
          size="lg"
          className="mt-4 h-13 w-full rounded-2xl font-bold"
          onClick={() => {
            rerouteToCentre(best.id);
            toast.success("Booking moved to " + best.name);
          }}
        >
          Use this centre
        </Button>
      </div>

      <div className="space-y-3">
        {CENTRES.map((c) => (
          <div
            key={c.id}
            className={cn(
              "surface-card p-4",
              c.id === booking.centreId && "border-primary/50 bg-primary-soft/30",
            )}
          >
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
              <div className="min-w-0">
                <p className="font-display text-base font-bold leading-snug">{c.name}</p>
                <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                  <MapPin className="size-3.5 shrink-0" /> {c.distanceKm} {t("common.km")} ·{" "}
                  {c.district}
                </p>
              </div>
              <LoadBadge load={c.load} />
            </div>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <p className="flex items-center gap-1.5 text-sm font-semibold">
                <Users className="size-4 text-primary" /> Queue {c.queue}
              </p>
              <p className="flex items-center gap-1.5 text-sm font-semibold">
                <Clock className="size-4 text-primary" /> ~{c.waitMin} min
              </p>
            </div>
            {c.id === booking.centreId && (
              <p className="mt-2 text-xs font-bold text-primary">Your current centre</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function Mini({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-card p-3 text-center">
      <p className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="font-display text-lg font-extrabold">{value}</p>
    </div>
  );
}
