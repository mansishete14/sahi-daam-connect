import { createFileRoute } from "@tanstack/react-router";
import { AlertTriangle, Banknote, Check, Loader2 } from "lucide-react";

import { SectionTitle } from "@/components/farmer/FarmerShell";
import { Progress } from "@/components/ui/progress";
import { useStore } from "@/lib/app-store";
import { CROPS, PAYMENT_STEPS, PRICES } from "@/lib/demo-data";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/app/payment")({
  head: () => ({
    meta: [
      { title: "Procurement & Payment Tracking — SAHI DAAM" },
      {
        name: "description",
        content:
          "Track every stage from crop delivery and weight verification to payment generation and bank transfer.",
      },
      { property: "og:title", content: "Procurement & Payment Tracking — SAHI DAAM" },
      {
        property: "og:description",
        content: "Know exactly where your crop and your payment are in the procurement process.",
      },
    ],
  }),
  component: PaymentPage,
});

function PaymentPage() {
  const { t, lang } = useI18n();
  const { booking } = useStore();
  const crop = CROPS.find((c) => c.id === booking.crop)!;
  const rate = PRICES.find((p) => p.crop === booking.crop)?.price ?? 5250;
  const total = rate * booking.quantity;
  const done = PAYMENT_STEPS.filter((s) => s.state === "done").length;
  const pct = Math.round((done / PAYMENT_STEPS.length) * 100);

  return (
    <div className="space-y-5">
      <SectionTitle title={t("pay.title")} subtitle={`Token #${booking.token}`} />

      <section className="surface-card field-grain p-5">
        <div className="grid grid-cols-2 gap-4">
          <Item label="Crop" value={`${crop.emoji} ${crop[lang]}`} />
          <Item label="Quantity" value={`${booking.quantity} ${t("common.quintals")}`} />
          <Item label="Rate" value={`₹${rate.toLocaleString("en-IN")} / Qtl`} />
          <Item label={t("pay.status")} value={t("pay.processing")} tone="warning" />
        </div>
        <div className="mt-4 rounded-2xl bg-primary p-4 text-primary-foreground">
          <p className="text-xs font-bold uppercase tracking-wide opacity-90">{t("pay.total")}</p>
          <p className="font-display text-4xl font-extrabold">₹{total.toLocaleString("en-IN")}</p>
        </div>
        <div className="mt-4">
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 pb-2">
            <p className="text-sm font-semibold text-muted-foreground">Procurement progress</p>
            <p className="shrink-0 font-display text-lg font-extrabold text-primary">{pct}%</p>
          </div>
          <Progress value={pct} className="h-3 rounded-full" />
        </div>
      </section>

      <div className="flex items-start gap-2 rounded-2xl border border-warning/40 bg-warning/20 p-4 text-sm">
        <AlertTriangle className="mt-0.5 size-5 shrink-0 text-warning-foreground" />
        <p>
          <span className="font-bold">Payment delayed at Bank Transfer stage.</span>{" "}
          <span className="text-muted-foreground">
            Expected credit in 2 working days. Grievance support: 1800-XXX-XXXX.
          </span>
        </p>
      </div>

      <section className="surface-card p-5">
        <h2 className="flex items-center gap-2 pb-4 font-display text-lg font-bold">
          <Banknote className="size-5 text-primary" /> Payment timeline
        </h2>
        <ol className="relative space-y-4 pl-8">
          <span className="absolute left-3 top-2 bottom-2 w-0.5 bg-border" aria-hidden />
          {PAYMENT_STEPS.map((s) => (
            <li key={s.label} className="relative">
              <span
                className={cn(
                  "absolute -left-[1.4rem] top-0 grid size-6 place-items-center rounded-full border-2 border-card",
                  s.state === "done" ? "bg-success text-success-foreground" : "bg-warning text-warning-foreground",
                )}
                aria-hidden
              >
                {s.state === "done" ? (
                  <Check className="size-3.5" />
                ) : (
                  <Loader2 className="size-3.5 animate-spin" />
                )}
              </span>
              <p className="font-bold leading-6">{s.label}</p>
              <p className="text-xs text-muted-foreground">
                {s.state === "done" ? "Completed" : t("pay.processing")}
              </p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}

function Item({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone?: "warning";
}) {
  return (
    <div className="min-w-0">
      <p className="text-[11px] font-bold uppercase tracking-wide text-muted-foreground">{label}</p>
      <p
        className={cn(
          "truncate font-display text-lg font-bold",
          tone === "warning" ? "text-warning-foreground" : "text-foreground",
        )}
      >
        {value}
      </p>
    </div>
  );
}
