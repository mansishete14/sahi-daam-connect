import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Bell,
  CalendarPlus,
  Clock,
  IndianRupee,
  MapPin,
  Navigation,
  Phone,
  Route as RouteIcon,
  ShoppingBasket,
  Sprout,
  Ticket,
  Users,
} from "lucide-react";

import { LoadBadge } from "@/components/LoadBadge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useStore } from "@/lib/app-store";
import { CROPS } from "@/lib/demo-data";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/app/")({
  head: () => ({
    meta: [
      { title: "Farmer Dashboard — SAHI DAAM" },
      {
        name: "description",
        content:
          "Today's procurement journey at a glance: slot time, token number, live queue position, waiting time and centre status.",
      },
      { property: "og:title", content: "Farmer Dashboard — SAHI DAAM" },
      {
        property: "og:description",
        content: "Your slot, token, queue position and estimated waiting time in one card.",
      },
    ],
  }),
  component: FarmerHome,
});

const QUICK = [
  { to: "/app/booking", key: "action.bookSlot", icon: CalendarPlus },
  { to: "/app/token", key: "action.myToken", icon: Ticket },
  { to: "/app/queue", key: "action.liveQueue", icon: Users },
  { to: "/app/prices", key: "action.cropPrices", icon: IndianRupee },
  { to: "/app/payment", key: "action.payment", icon: Sprout },
  { to: "/app/profile", key: "action.myCrops", icon: Sprout },
  { to: "/app/centres", key: "action.findCentre", icon: MapPin },
  { to: "/app/checkin", key: "action.checkIn", icon: Navigation },
  { to: "/app/store", key: "action.store", icon: ShoppingBasket },
] as const;

function FarmerHome() {
  const { t, lang } = useI18n();
  const { profile, booking, serving, position, waitMin, centre, rerouted } = useStore();
  const crop = CROPS.find((c) => c.id === booking.crop)!;
  const approaching = position <= 4;
  const progressPct = Math.min(100, Math.round(((10 - Math.min(position, 10)) / 10) * 100));

  return (
    <div className="space-y-5">
      <div>
        <p className="text-sm text-muted-foreground">{new Date().toDateString()}</p>
        <h1 className="font-display text-3xl font-extrabold text-foreground">
          {t("home.greeting")}, {profile.name.split(" ")[0]} 🙏
        </h1>
      </div>

      {approaching && (
        <Link
          to="/app/alert"
          className="flex items-center gap-3 rounded-3xl border border-warning/40 bg-warning/20 p-4"
        >
          <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-warning text-warning-foreground">
            <Bell className="size-5" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-bold text-foreground">{t("queue.approaching")}</span>
            <span className="block truncate text-xs text-muted-foreground">{t("queue.reachIn")}</span>
          </span>
          <ArrowRight className="size-5 shrink-0 text-muted-foreground" />
        </Link>
      )}

      {rerouted && (
        <div className="rounded-3xl border border-primary/30 bg-primary-soft/50 p-4 text-sm">
          <p className="font-bold text-primary">Booking moved to {centre.name}</p>
          <p className="text-muted-foreground">New slot {booking.slotTime} · wait ~{booking.waitMin} min</p>
        </div>
      )}

      {/* Today's Procurement Journey */}
      <section className="surface-card field-grain overflow-hidden">
        <div className="border-b border-border px-5 py-4">
          <p className="text-xs font-bold uppercase tracking-wide text-primary">
            {t("home.journeyCard")}
          </p>
          <div className="mt-2 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
            <div className="min-w-0">
              <p className="truncate font-display text-2xl font-extrabold">
                {crop.emoji} {crop[lang]} · {booking.quantity} {t("common.quintals")}
              </p>
              <p className="truncate text-sm text-muted-foreground">{booking.vehicle}</p>
            </div>
            <LoadBadge load={centre.load} />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-px bg-border">
          <Stat label={t("home.todaySlot")} value={booking.slotTime} icon={<Clock className="size-4" />} />
          <Stat label={t("home.token")} value={`#${booking.token}`} big />
          <Stat label={t("home.serving")} value={`#${serving}`} />
          <Stat label={t("home.position")} value={String(position)} big />
        </div>

        <div className="space-y-3 px-5 py-4">
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
            <p className="min-w-0 text-sm font-semibold text-muted-foreground">{t("home.waiting")}</p>
            <p className="shrink-0 font-display text-xl font-extrabold text-primary">
              {waitMin} {t("common.minutes")}
            </p>
          </div>
          <Progress value={progressPct} className="h-3 rounded-full" />
          <div className="flex items-start gap-2 text-sm">
            <MapPin className="mt-0.5 size-4 shrink-0 text-primary" />
            <p className="min-w-0">
              <span className="font-semibold text-foreground">{centre.name}</span>
              <span className="block text-xs text-muted-foreground">
                {t("home.status")}: {t("home.open")} · {centre.distanceKm} {t("common.km")}
              </span>
            </p>
          </div>
          <Button asChild size="lg" className="h-14 w-full rounded-2xl text-base font-bold">
            <Link to="/app/journey">
              <RouteIcon className="size-5" /> {t("action.viewJourney")}
            </Link>
          </Button>
        </div>
      </section>

      <section>
        <h2 className="pb-3 font-display text-lg font-bold">{t("home.quickActions")}</h2>
        <div className="grid grid-cols-3 gap-3">
          {QUICK.map((q) => (
            <Link
              key={q.to + q.key}
              to={q.to}
              className="surface-card flex flex-col items-center gap-2 px-2 py-4 text-center transition-colors hover:bg-primary-soft/40"
            >
              <span className="grid size-11 place-items-center rounded-2xl bg-primary-soft text-primary">
                <q.icon className="size-5" />
              </span>
              <span className="text-[11px] font-bold leading-tight text-foreground">{t(q.key)}</span>
            </Link>
          ))}
        </div>
      </section>

      <Link
        to="/helpline"
        className="flex items-center gap-3 rounded-3xl border border-warning/40 bg-warning/20 p-4"
      >
        <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-warning text-warning-foreground">
          <Phone className="size-5" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-bold">📞 शेतकरी हेल्पलाइन</span>
          <span className="block truncate text-xs text-muted-foreground">
            स्मार्टफोन नसलेल्या शेतकऱ्यासाठी ऑपरेटर बुकिंग व IVR
          </span>
        </span>
        <ArrowRight className="size-5 shrink-0 text-muted-foreground" />
      </Link>

      <Link
        to="/app/reroute"
        className="flex items-center gap-3 rounded-3xl border border-border bg-card p-4"
      >
        <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-destructive/10 text-destructive">
          <Bell className="size-5" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-bold">Centre alerts &amp; re-routing</span>
          <span className="block truncate text-xs text-muted-foreground">
            Machine breakdown, closures and AI alternatives
          </span>
        </span>
        <ArrowRight className="size-5 shrink-0 text-muted-foreground" />
      </Link>
    </div>
  );
}

function Stat({
  label,
  value,
  icon,
  big,
}: {
  label: string;
  value: string;
  icon?: React.ReactNode;
  big?: boolean;
}) {
  return (
    <div className="bg-card px-5 py-3">
      <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-muted-foreground">
        {icon}
        <span className="min-w-0 truncate">{label}</span>
      </p>
      <p
        className={
          big
            ? "font-display text-3xl font-extrabold text-primary"
            : "font-display text-xl font-bold text-foreground"
        }
      >
        {value}
      </p>
    </div>
  );
}
