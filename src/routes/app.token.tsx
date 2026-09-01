import { createFileRoute, Link } from "@tanstack/react-router";
import { CalendarDays, CheckCircle2, Clock, MapPin, QrCode, Truck, Users } from "lucide-react";

import { SectionTitle } from "@/components/farmer/FarmerShell";
import { Button } from "@/components/ui/button";
import { useStore } from "@/lib/app-store";
import { CROPS } from "@/lib/demo-data";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/app/token")({
  head: () => ({
    meta: [
      { title: "My Token — SAHI DAAM" },
      {
        name: "description",
        content:
          "Your digital procurement token: token number, slot time, centre, crop details and estimated waiting time.",
      },
      { property: "og:title", content: "My Token — SAHI DAAM" },
      {
        property: "og:description",
        content: "A digital ticket for your procurement slot — no paper, no queue confusion.",
      },
    ],
  }),
  component: TokenPage,
});

function TokenPage() {
  const { t, lang } = useI18n();
  const { booking, centre, waitMin, checkedIn } = useStore();
  const crop = CROPS.find((c) => c.id === booking.crop)!;

  return (
    <div className="space-y-5">
      <SectionTitle title={t("book.confirmed")} subtitle={t("action.myToken")} />

      <div className="flex items-center gap-2 rounded-2xl border border-success/30 bg-success/10 p-4 text-sm font-semibold text-success">
        <CheckCircle2 className="size-5 shrink-0" />
        Your slot is confirmed. Please carry this token on your phone.
      </div>

      {/* Digital ticket */}
      <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-card">
        <div className="field-grain bg-primary px-5 py-6 text-primary-foreground">
          <p className="text-xs font-bold uppercase tracking-widest opacity-90">
            Procurement Token
          </p>
          <p className="font-display text-6xl font-extrabold leading-none">#{booking.token}</p>
          <p className="mt-2 text-sm font-semibold opacity-90">
            {crop.emoji} {crop[lang]} · {booking.quantity} {t("common.quintals")}
          </p>
        </div>

        <div className="relative flex items-center">
          <span className="absolute -left-3 size-6 rounded-full bg-background" />
          <span className="h-px w-full border-t-2 border-dashed border-border" />
          <span className="absolute -right-3 size-6 rounded-full bg-background" />
        </div>

        <div className="grid grid-cols-2 gap-4 p-5">
          <Row icon={<CalendarDays className="size-4" />} label="Date" value={booking.date} />
          <Row icon={<Clock className="size-4" />} label="Slot Time" value={booking.slotTime} />
          <Row icon={<Truck className="size-4" />} label="Vehicle" value={booking.vehicle} />
          <Row
            icon={<Users className="size-4" />}
            label={t("home.waiting")}
            value={`${waitMin} ${t("common.minutes")}`}
          />
          <div className="col-span-2">
            <Row icon={<MapPin className="size-4" />} label={t("home.centre")} value={centre.name} />
          </div>
        </div>

        <div className="flex items-center gap-4 border-t border-border bg-cream/60 px-5 py-4">
          <span className="grid size-16 shrink-0 place-items-center rounded-2xl bg-card text-foreground">
            <QrCode className="size-10" />
          </span>
          <p className="min-w-0 text-xs text-muted-foreground">
            Show this QR at the centre gate for instant verification. Status:{" "}
            <span className="font-bold text-foreground">{checkedIn ? "ACTIVE" : "BOOKED"}</span>
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Button asChild size="lg" className="h-14 rounded-2xl font-bold">
          <Link to="/app/queue">{t("action.liveQueue")}</Link>
        </Button>
        <Button asChild size="lg" variant="secondary" className="h-14 rounded-2xl font-bold">
          <Link to="/app/checkin">{t("action.checkIn")}</Link>
        </Button>
      </div>
    </div>
  );
}

function Row({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="min-w-0">
      <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-muted-foreground">
        <span className="shrink-0 text-primary">{icon}</span>
        <span className="min-w-0 truncate">{label}</span>
      </p>
      <p className="mt-0.5 font-semibold leading-snug text-foreground">{value}</p>
    </div>
  );
}
