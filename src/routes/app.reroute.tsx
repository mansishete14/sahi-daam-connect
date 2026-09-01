import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { AlertTriangle, ArrowRight, Clock, MapPin, Users, Wrench } from "lucide-react";
import { toast } from "sonner";

import { SectionTitle } from "@/components/farmer/FarmerShell";
import { LoadBadge } from "@/components/LoadBadge";
import { Button } from "@/components/ui/button";
import { useStore } from "@/lib/app-store";
import { CENTRES } from "@/lib/demo-data";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/app/reroute")({
  head: () => ({
    meta: [
      { title: "Emergency Re-routing — SAHI DAAM" },
      {
        name: "description",
        content:
          "If a procurement centre becomes unavailable, SAHI DAAM instantly suggests the best alternative centre for your token.",
      },
      { property: "og:title", content: "Emergency Re-routing — SAHI DAAM" },
      {
        property: "og:description",
        content: "Centre breakdown? Move your booking to a nearby centre in one tap.",
      },
    ],
  }),
  component: ReroutePage,
});

function ReroutePage() {
  const { t } = useI18n();
  const { booking, rerouteToCentre, rerouted } = useStore();
  const navigate = useNavigate();
  const alt = CENTRES.find((c) => c.id === "c-b")!;

  return (
    <div className="space-y-5">
      <SectionTitle title="Centre Alert" subtitle="Emergency re-routing" />

      <section className="overflow-hidden rounded-3xl border border-destructive/35 bg-card shadow-card">
        <div className="flex items-center gap-3 bg-destructive/10 px-5 py-4">
          <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-destructive text-destructive-foreground">
            <AlertTriangle className="size-6" />
          </span>
          <div className="min-w-0">
            <p className="font-display text-lg font-extrabold leading-snug text-destructive">
              Centre A Temporarily Unavailable
            </p>
            <p className="truncate text-xs text-muted-foreground">
              Shree Krushi Procurement Centre, Nagpur
            </p>
          </div>
        </div>
        <div className="space-y-3 p-5 text-sm">
          <p className="flex items-center gap-2 font-semibold">
            <Wrench className="size-4 text-muted-foreground" /> Reason: Weighing machine maintenance
          </p>
          <p className="text-muted-foreground">
            Affected booking: <span className="font-bold text-foreground">Token #{booking.token}</span> ·{" "}
            {booking.slotTime}
          </p>
        </div>
      </section>

      <section className="rounded-3xl border-2 border-primary bg-primary-soft/50 p-5">
        <p className="text-xs font-bold uppercase tracking-wide text-primary">
          Recommended alternative
        </p>
        <div className="mt-1 grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
          <p className="min-w-0 font-display text-xl font-extrabold leading-snug">{alt.name}</p>
          <LoadBadge load={alt.load} />
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2">
          <Mini icon={<MapPin className="size-4" />} label="Distance" value={`${alt.distanceKm} km`} />
          <Mini icon={<Users className="size-4" />} label="Queue" value={String(alt.queue)} />
          <Mini icon={<Clock className="size-4" />} label="Wait" value="24 min" />
        </div>

        {rerouted ? (
          <p className="mt-4 rounded-2xl bg-success/12 p-4 text-sm font-bold text-success">
            Your booking has been moved. New slot: {booking.slotTime}.
          </p>
        ) : (
          <Button
            size="lg"
            className="mt-4 h-14 w-full rounded-2xl text-base font-bold"
            onClick={() => {
              rerouteToCentre(alt.id);
              toast.success("Booking moved to " + alt.name);
              navigate({ to: "/app/token" });
            }}
          >
            Move to Centre B <ArrowRight className="size-5" />
          </Button>
        )}

        <Button asChild variant="secondary" size="lg" className="mt-3 h-13 w-full rounded-2xl font-bold">
          <Link to="/app/centres">View Other Centres</Link>
        </Button>
      </section>

      <p className="text-center text-xs text-muted-foreground">
        {t("prices.demo")} — alerts are simulated for this prototype.
      </p>
    </div>
  );
}

function Mini({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-2xl bg-card p-3 text-center">
      <p className="flex items-center justify-center gap-1 text-[10px] font-bold uppercase tracking-wide text-muted-foreground">
        <span className="text-primary">{icon}</span> {label}
      </p>
      <p className="font-display text-base font-extrabold">{value}</p>
    </div>
  );
}
