import { createFileRoute, Link } from "@tanstack/react-router";
import { Bell, Clock, MapPin, Navigation, Ticket } from "lucide-react";
import { toast } from "sonner";

import { SectionTitle } from "@/components/farmer/FarmerShell";
import { Button } from "@/components/ui/button";
import { useStore } from "@/lib/app-store";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/app/alert")({
  head: () => ({
    meta: [
      { title: "Smart Arrival Alert — SAHI DAAM" },
      {
        name: "description",
        content:
          "SAHI DAAM tells farmers exactly when to start their journey so they arrive just before their token is called.",
      },
      { property: "og:title", content: "Smart Arrival Alert — SAHI DAAM" },
      {
        property: "og:description",
        content: "Your turn is approaching — start your journey to the procurement centre.",
      },
    ],
  }),
  component: AlertPage,
});

function AlertPage() {
  const { t } = useI18n();
  const { booking, serving, centre, waitMin } = useStore();

  return (
    <div className="space-y-5">
      <SectionTitle title="Smart Arrival Alert" subtitle="Notification" />

      <section className="overflow-hidden rounded-3xl border border-warning/40 bg-card shadow-card">
        <div className="flex items-center gap-3 bg-warning/25 px-5 py-4">
          <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-warning text-warning-foreground">
            <Bell className="size-6" />
          </span>
          <div className="min-w-0">
            <p className="font-display text-xl font-extrabold">{t("queue.approaching")}</p>
            <p className="text-xs text-muted-foreground">Just now · {centre.name}</p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-px bg-border">
          <Cell label={t("home.token")} value={`#${booking.token}`} />
          <Cell label="Current" value={`#${Math.max(serving, booking.token - 4)}`} />
          <Cell label="Est. time" value={`${Math.max(waitMin, 20)} min`} />
        </div>

        <div className="space-y-4 p-5">
          <p className="rounded-2xl bg-primary-soft/50 p-4 text-sm font-semibold text-foreground">
            “Please start your journey to the procurement centre.”
          </p>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <Info icon={<MapPin className="size-4" />} label="Centre distance" value={`${centre.distanceKm} km`} />
            <Info icon={<Clock className="size-4" />} label="Travel time" value={`${Math.round(centre.distanceKm * 3)} min`} />
          </div>
          <Button
            size="lg"
            className="h-14 w-full rounded-2xl text-base font-bold"
            onClick={() => toast.success("Opening navigation to " + centre.name + " (demo)")}
          >
            <Navigation className="size-5" /> Navigate to Centre
          </Button>
          <Button asChild variant="secondary" size="lg" className="h-13 w-full rounded-2xl font-bold">
            <Link to="/app/checkin">
              <Ticket className="size-4" /> {t("action.checkIn")}
            </Link>
          </Button>
        </div>
      </section>
    </div>
  );
}

function Cell({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-card px-3 py-3 text-center">
      <p className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="font-display text-2xl font-extrabold text-primary">{value}</p>
    </div>
  );
}

function Info({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-2xl border border-border p-3">
      <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-muted-foreground">
        <span className="text-primary">{icon}</span> {label}
      </p>
      <p className="font-display text-lg font-extrabold">{value}</p>
    </div>
  );
}
