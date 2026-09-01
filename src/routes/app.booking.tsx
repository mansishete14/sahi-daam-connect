import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Check, Sparkles, Truck } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { SectionTitle } from "@/components/farmer/FarmerShell";
import { LoadBadge } from "@/components/LoadBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useStore } from "@/lib/app-store";
import { CENTRES, CROPS, SLOTS, VEHICLES, type CropId } from "@/lib/demo-data";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/app/booking")({
  head: () => ({
    meta: [
      { title: "Smart Slot Booking — SAHI DAAM" },
      {
        name: "description",
        content:
          "Pick your crop, quantity, vehicle and centre — SAHI DAAM recommends the slot with the shortest expected waiting time.",
      },
      { property: "og:title", content: "Smart Slot Booking — SAHI DAAM" },
      {
        property: "og:description",
        content: "AI recommended procurement slots based on queue, quantity and centre capacity.",
      },
    ],
  }),
  component: BookingPage,
});

function BookingPage() {
  const { t, lang } = useI18n();
  const { booking, setBooking } = useStore();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [crop, setCrop] = useState<CropId>(booking.crop);
  const [qty, setQty] = useState(String(booking.quantity));
  const [vehicle, setVehicle] = useState(booking.vehicle);
  const [centreId, setCentreId] = useState(booking.centreId);
  const [slot, setSlot] = useState(SLOTS[1]!.time);

  const recommended = SLOTS[1]!;
  const centre = CENTRES.find((c) => c.id === centreId)!;

  const confirm = () => {
    const chosen = SLOTS.find((s) => s.time === slot) ?? recommended;
    if (!chosen) return;
    setBooking({
      token: 47,
      crop,
      quantity: Number(qty) || 18,
      vehicle,
      centreId,
      slotTime: chosen.time,
      date: "Today",
      waitMin: chosen.waitMin,
    });
    toast.success(t("book.confirmed"));
    navigate({ to: "/app/token" });
  };

  return (
    <div className="space-y-5">
      <SectionTitle title={t("book.title")} subtitle={`Step ${step} of 5`} />

      <div className="flex gap-1.5">
        {[1, 2, 3, 4, 5].map((s) => (
          <span
            key={s}
            className={cn(
              "h-2 flex-1 rounded-full",
              s <= step ? "bg-primary" : "bg-muted",
            )}
          />
        ))}
      </div>

      {step === 1 && (
        <Card title={t("book.selectCrop")}>
          <div className="grid grid-cols-2 gap-3">
            {CROPS.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setCrop(c.id)}
                className={cn(
                  "flex items-center gap-2 rounded-2xl border p-4 text-left font-semibold transition-colors",
                  crop === c.id
                    ? "border-primary bg-primary-soft text-primary"
                    : "border-border bg-card",
                )}
              >
                <span className="text-2xl" aria-hidden>
                  {c.emoji}
                </span>
                <span className="min-w-0 flex-1 truncate">{c[lang]}</span>
                {crop === c.id && <Check className="size-4 shrink-0" />}
              </button>
            ))}
          </div>
        </Card>
      )}

      {step === 2 && (
        <Card title={t("book.quantity")}>
          <div className="flex items-center gap-3">
            <Input
              value={qty}
              inputMode="numeric"
              onChange={(e) => setQty(e.target.value)}
              className="h-20 rounded-2xl text-center font-display text-4xl font-extrabold"
            />
            <span className="shrink-0 text-lg font-bold text-muted-foreground">
              {t("common.quintals")}
            </span>
          </div>
          <div className="mt-3 flex gap-2">
            {[10, 15, 18, 25].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setQty(String(n))}
                className="flex-1 rounded-2xl border border-border bg-card py-2.5 text-sm font-bold"
              >
                {n}
              </button>
            ))}
          </div>
        </Card>
      )}

      {step === 3 && (
        <Card title={t("book.vehicle")}>
          <div className="space-y-3">
            {VEHICLES.map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => setVehicle(v.label)}
                className={cn(
                  "flex w-full items-center gap-3 rounded-2xl border p-4 text-left transition-colors",
                  vehicle === v.label
                    ? "border-primary bg-primary-soft"
                    : "border-border bg-card",
                )}
              >
                <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-secondary text-primary">
                  <Truck className="size-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-bold">{v.label}</span>
                  <span className="block text-xs text-muted-foreground">{v.capacity}</span>
                </span>
                {vehicle === v.label && <Check className="size-5 shrink-0 text-primary" />}
              </button>
            ))}
          </div>
        </Card>
      )}

      {step === 4 && (
        <Card title={t("book.centre")}>
          <div className="space-y-3">
            {CENTRES.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setCentreId(c.id)}
                className={cn(
                  "block w-full rounded-2xl border p-4 text-left transition-colors",
                  centreId === c.id ? "border-primary bg-primary-soft" : "border-border bg-card",
                )}
              >
                <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2">
                  <p className="min-w-0 font-bold leading-snug">{c.name}</p>
                  <LoadBadge load={c.load} />
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  {c.distanceKm} km · Queue {c.queue} · ~{c.waitMin} min wait
                </p>
              </button>
            ))}
          </div>
          <Button asChild variant="ghost" className="mt-3 w-full rounded-2xl font-semibold">
            <Link to="/app/centres">{t("action.findCentre")} →</Link>
          </Button>
        </Card>
      )}

      {step === 5 && (
        <div className="space-y-4">
          <div className="rounded-3xl border-2 border-primary bg-primary-soft/50 p-5">
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-primary">
              <Sparkles className="size-4" /> {t("book.aiSlot")}
            </p>
            <div className="mt-2 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
              <p className="font-display text-4xl font-extrabold text-foreground">
                {recommended.time}
              </p>
              <LoadBadge load={recommended.load} />
            </div>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <MiniStat label="Expected waiting" value={`${recommended.waitMin} min`} />
              <MiniStat label="Centre load" value={recommended.load} />
            </div>
            <p className="mt-3 rounded-2xl bg-card/70 p-3 text-xs leading-relaxed text-muted-foreground">
              “Based on your crop quantity, current queue and centre capacity.”
            </p>
            <Button
              size="lg"
              className="mt-4 h-14 w-full rounded-2xl text-base font-bold"
              onClick={() => {
                setSlot(recommended.time);
                confirm();
              }}
            >
              {t("book.confirm")} <ArrowRight className="size-5" />
            </Button>
          </div>

          <Card title={t("book.alternatives")}>
            <div className="space-y-2">
              {SLOTS.filter((s) => s.time !== recommended.time).map((s) => (
                <button
                  key={s.time}
                  type="button"
                  onClick={() => {
                    setSlot(s.time);
                    confirm();
                  }}
                  className="grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-2xl border border-border bg-card p-4 text-left"
                >
                  <span className="min-w-0">
                    <span className="block font-display text-xl font-bold">{s.time}</span>
                    <span className="block text-xs text-muted-foreground">
                      Expected waiting {s.waitMin} min
                    </span>
                  </span>
                  <LoadBadge load={s.load} />
                </button>
              ))}
            </div>
          </Card>

          <div className="surface-card p-4 text-sm">
            <p className="font-bold">Booking summary</p>
            <ul className="mt-2 space-y-1 text-muted-foreground">
              <li>Crop: {CROPS.find((c) => c.id === crop)![lang]}</li>
              <li>
                Quantity: {qty} {t("common.quintals")}
              </li>
              <li>Vehicle: {vehicle}</li>
              <li>Centre: {centre.name}</li>
            </ul>
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3">
        <Button
          variant="secondary"
          size="lg"
          className="h-13 rounded-2xl font-bold"
          disabled={step === 1}
          onClick={() => setStep((s) => Math.max(1, s - 1))}
        >
          <ArrowLeft className="size-4" /> {t("common.back")}
        </Button>
        <Button
          size="lg"
          className="h-13 rounded-2xl font-bold"
          disabled={step === 5}
          onClick={() => setStep((s) => Math.min(5, s + 1))}
        >
          {t("common.next")} <ArrowRight className="size-4" />
        </Button>
      </div>
    </div>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="surface-card p-5">
      <h2 className="pb-4 font-display text-xl font-bold">{title}</h2>
      {children}
    </section>
  );
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-card p-3">
      <p className="text-[11px] font-bold uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="font-display text-lg font-extrabold">{value}</p>
    </div>
  );
}
