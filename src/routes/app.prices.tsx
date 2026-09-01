import { createFileRoute } from "@tanstack/react-router";
import { Info, TrendingDown, TrendingUp } from "lucide-react";
import { useState } from "react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import { SectionTitle } from "@/components/farmer/FarmerShell";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CROPS, DISTRICTS, PRICE_TREND, PRICES } from "@/lib/demo-data";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/app/prices")({
  head: () => ({
    meta: [
      { title: "Today's Crop Prices — SAHI DAAM" },
      {
        name: "description",
        content:
          "Compare demo market rates for soybean, cotton, rice, wheat, maize and pulses across Maharashtra districts and markets.",
      },
      { property: "og:title", content: "Today's Crop Prices — SAHI DAAM" },
      {
        property: "og:description",
        content: "Crop-wise market rates with a 7-day price trend chart.",
      },
    ],
  }),
  component: PricesPage,
});

function PricesPage() {
  const { t, lang } = useI18n();
  const [crop, setCrop] = useState("all");
  const [district, setDistrict] = useState("all");
  const [market, setMarket] = useState("all");
  const [trendCrop, setTrendCrop] = useState("soybean");

  const markets = Array.from(new Set(PRICES.map((p) => p.market)));
  const rows = PRICES.filter(
    (p) =>
      (crop === "all" || p.crop === crop) &&
      (district === "all" || p.district === district) &&
      (market === "all" || p.market === market),
  );

  return (
    <div className="space-y-5">
      <SectionTitle title={t("prices.title")} subtitle={t("prices.demo")} />

      <div className="flex items-start gap-2 rounded-2xl border border-accent bg-accent/50 p-3 text-xs text-accent-foreground">
        <Info className="mt-0.5 size-4 shrink-0" />
        <p>
          <span className="font-bold">{t("prices.demo")}</span> — values shown are illustrative
          prototype data, not real-time government mandi prices.
        </p>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <Filter value={crop} onChange={setCrop} placeholder="Crop">
          <SelectItem value="all">All crops</SelectItem>
          {CROPS.filter((c) => c.id !== "other").map((c) => (
            <SelectItem key={c.id} value={c.id}>
              {c[lang]}
            </SelectItem>
          ))}
        </Filter>
        <Filter value={district} onChange={setDistrict} placeholder="District">
          <SelectItem value="all">All districts</SelectItem>
          {DISTRICTS.map((d) => (
            <SelectItem key={d} value={d}>
              {d}
            </SelectItem>
          ))}
        </Filter>
        <Filter value={market} onChange={setMarket} placeholder="Market">
          <SelectItem value="all">All markets</SelectItem>
          {markets.map((m) => (
            <SelectItem key={m} value={m}>
              {m}
            </SelectItem>
          ))}
        </Filter>
      </div>

      <div className="space-y-3">
        {rows.map((p) => {
          const meta = CROPS.find((c) => c.id === p.crop);
          const up = p.change >= 0;
          return (
            <button
              key={p.crop}
              type="button"
              onClick={() => setTrendCrop(p.crop)}
              className="surface-card grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 p-4 text-left"
            >
              <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-primary-soft text-2xl">
                {meta?.emoji ?? "🌾"}
              </span>
              <span className="min-w-0">
                <span className="block truncate font-display text-lg font-bold">
                  {meta ? meta[lang] : p.name}
                </span>
                <span className="block truncate text-xs text-muted-foreground">{p.market}</span>
              </span>
              <span className="shrink-0 text-right">
                <span className="block font-display text-xl font-extrabold text-foreground">
                  ₹{p.price.toLocaleString("en-IN")}
                </span>
                <span className="block text-[11px] text-muted-foreground">
                  {t("prices.perQuintal")}
                </span>
                <span
                  className={cn(
                    "mt-1 inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[11px] font-bold",
                    up ? "bg-success/12 text-success" : "bg-destructive/10 text-destructive",
                  )}
                >
                  {up ? <TrendingUp className="size-3" /> : <TrendingDown className="size-3" />}
                  {up ? "↑" : "↓"} {Math.abs(p.change)}%
                </span>
              </span>
            </button>
          );
        })}
        {rows.length === 0 && (
          <p className="rounded-2xl border border-border p-6 text-center text-sm text-muted-foreground">
            No demo prices match these filters.
          </p>
        )}
      </div>

      <section className="surface-card p-5">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 pb-3">
          <h2 className="min-w-0 truncate font-display text-lg font-bold">{t("prices.trend")}</h2>
          <Select value={trendCrop} onValueChange={setTrendCrop}>
            <SelectTrigger className="h-9 w-28 shrink-0 rounded-full text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.keys(PRICE_TREND).map((k) => (
                <SelectItem key={k} value={k}>
                  {CROPS.find((c) => c.id === k)?.[lang] ?? k}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={PRICE_TREND[trendCrop] ?? []}>
              <defs>
                <linearGradient id="priceFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.35} />
                  <stop offset="100%" stopColor="var(--primary)" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="var(--border)" vertical={false} />
              <XAxis dataKey="day" stroke="var(--muted-foreground)" fontSize={11} tickLine={false} />
              <YAxis
                stroke="var(--muted-foreground)"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                domain={["dataMin - 100", "dataMax + 100"]}
              />
              <Tooltip
                contentStyle={{
                  borderRadius: 16,
                  border: "1px solid var(--border)",
                  background: "var(--card)",
                  fontSize: 12,
                }}
                formatter={(v: number) => [`₹${v}`, "Price"]}
              />
              <Area
                type="monotone"
                dataKey="price"
                stroke="var(--primary)"
                strokeWidth={3}
                fill="url(#priceFill)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
}

function Filter({
  value,
  onChange,
  placeholder,
  children,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  children: React.ReactNode;
}) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className="h-11 rounded-2xl text-xs font-semibold">
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>{children}</SelectContent>
    </Select>
  );
}
