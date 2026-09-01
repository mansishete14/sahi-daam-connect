import { createFileRoute, Link } from "@tanstack/react-router";
import { CheckCircle2, MapPin, Navigation, ScanLine } from "lucide-react";
import { toast } from "sonner";

import { SectionTitle } from "@/components/farmer/FarmerShell";
import { Button } from "@/components/ui/button";
import { useStore } from "@/lib/app-store";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/app/checkin")({
  head: () => ({
    meta: [
      { title: "GPS Check-in — SAHI DAAM" },
      {
        name: "description",
        content:
          "Activate your procurement token with a GPS check-in when you reach the centre — no paperwork at the gate.",
      },
      { property: "og:title", content: "GPS Check-in — SAHI DAAM" },
      {
        property: "og:description",
        content: "Location-based token activation at the procurement centre.",
      },
    ],
  }),
  component: CheckInPage,
});

function CheckInPage() {
  const { t } = useI18n();
  const { booking, centre, checkedIn, checkIn } = useStore();
  const distance = 1.2;

  return (
    <div className="space-y-5">
      <SectionTitle title="Procurement Centre Check-in" subtitle={centre.name} />

      {/* Map-style visual */}
      <div className="relative h-52 overflow-hidden rounded-3xl border border-border bg-primary-soft/40">
        <div
          className="absolute inset-0 opacity-60"
          style={{
            backgroundImage:
              "linear-gradient(to right, color-mix(in oklab, var(--border) 70%, transparent) 1px, transparent 1px), linear-gradient(to bottom, color-mix(in oklab, var(--border) 70%, transparent) 1px, transparent 1px)",
            backgroundSize: "28px 28px",
          }}
          aria-hidden
        />
        <div className="absolute left-[22%] top-[62%]">
          <span className="pulse-ring grid size-10 place-items-center rounded-full bg-primary text-primary-foreground">
            <Navigation className="size-5" />
          </span>
          <span className="mt-1 block rounded-full bg-card px-2 py-0.5 text-[10px] font-bold shadow-soft">
            You
          </span>
        </div>
        <div className="absolute right-[20%] top-[24%]">
          <span className="grid size-10 place-items-center rounded-full bg-earth text-earth-foreground shadow-soft">
            <MapPin className="size-5" />
          </span>
          <span className="mt-1 block rounded-full bg-card px-2 py-0.5 text-[10px] font-bold shadow-soft">
            Centre
          </span>
        </div>
        <svg className="absolute inset-0 size-full" aria-hidden>
          <line
            x1="26%"
            y1="66%"
            x2="76%"
            y2="30%"
            stroke="var(--primary)"
            strokeWidth="3"
            strokeDasharray="8 8"
          />
        </svg>
      </div>

      <section className="surface-card p-5">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wide text-muted-foreground">
              Distance from centre
            </p>
            <p className="font-display text-3xl font-extrabold text-primary">
              {distance} {t("common.km")}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wide text-muted-foreground">
              {t("home.status")}
            </p>
            <p className="font-display text-xl font-bold text-success">
              {checkedIn ? "Checked In" : "Check-in Available"}
            </p>
          </div>
        </div>

        {checkedIn ? (
          <div className="mt-5 space-y-3 rounded-2xl border border-success/30 bg-success/10 p-4">
            <p className="flex items-center gap-2 font-display text-lg font-extrabold text-success">
              <CheckCircle2 className="size-5" /> Check-in Successful
            </p>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <p className="text-[11px] font-bold uppercase text-muted-foreground">Token</p>
                <p className="font-display text-2xl font-extrabold">#{booking.token}</p>
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase text-muted-foreground">Status</p>
                <p className="font-display text-2xl font-extrabold text-success">ACTIVE</p>
              </div>
            </div>
            <p className="text-sm text-muted-foreground">
              Your token has been activated because you are near the procurement centre.
            </p>
            <Button asChild size="lg" className="h-13 w-full rounded-2xl font-bold">
              <Link to="/app/queue">{t("action.liveQueue")}</Link>
            </Button>
          </div>
        ) : (
          <Button
            size="lg"
            className="mt-5 h-14 w-full rounded-2xl text-base font-bold"
            onClick={() => {
              checkIn();
              toast.success("Check-in successful — token #" + booking.token + " is ACTIVE");
            }}
          >
            <ScanLine className="size-5" /> Check In
          </Button>
        )}

        <p className="mt-4 text-center text-xs text-muted-foreground">
          Mock GPS data is used for this prototype.
        </p>
      </section>
    </div>
  );
}
