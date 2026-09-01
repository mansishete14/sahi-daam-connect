import { createFileRoute } from "@tanstack/react-router";
import { AlertTriangle, Banknote, Building2, MapPin, Timer, Users, Wheat } from "lucide-react";
import { useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { DesktopShell, StatTile } from "@/components/DesktopShell";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  CENTRE_LOAD,
  CROP_DISTRIBUTION,
  DAILY_PROCUREMENT,
  DISTRICTS,
  GOV_CENTRES,
  GOV_STATS,
  PAYMENT_DELAYS,
  WAIT_TIME_TREND,
} from "@/lib/demo-data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/gov")({
  head: () => ({
    meta: [
      { title: "District Procurement Command Centre — SAHI DAAM" },
      {
        name: "description",
        content:
          "District-level monitoring of procurement centres: live load status, crop-wise procurement, waiting times and payment delays.",
      },
      { property: "og:title", content: "District Procurement Command Centre — SAHI DAAM" },
      {
        property: "og:description",
        content: "Government dashboard for centre utilisation, congestion and payment monitoring.",
      },
    ],
  }),
  component: GovDashboard,
});

const CHART_COLORS = ["var(--chart-1)", "var(--chart-2)", "var(--chart-4)", "var(--chart-3)"];

const statusStyles = {
  GREEN: "bg-success text-success-foreground",
  YELLOW: "bg-warning text-warning-foreground",
  RED: "bg-destructive text-destructive-foreground",
} as const;

function GovDashboard() {
  const [district, setDistrict] = useState("All districts");
  const [crop, setCrop] = useState("All crops");
  const [range, setRange] = useState("This week");

  return (
    <DesktopShell role="Government / District">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-4 pb-6">
        <div className="min-w-0">
          <h1 className="truncate font-display text-3xl font-extrabold">
            District Procurement Command Centre
          </h1>
          <p className="text-sm text-muted-foreground">
            Maharashtra · Live monitoring of {GOV_STATS.totalCentres} procurement centres
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          <Filter value={district} onChange={setDistrict} options={["All districts", ...DISTRICTS]} />
          <Filter
            value={crop}
            onChange={setCrop}
            options={["All crops", "Soybean", "Rice", "Cotton", "Wheat"]}
          />
          <Filter value={range} onChange={setRange} options={["Today", "This week", "This month"]} />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <StatTile label="Total Farmers" value={GOV_STATS.totalFarmers} icon={<Users className="size-4" />} />
        <StatTile label="Total Centres" value={GOV_STATS.totalCentres} icon={<Building2 className="size-4" />} />
        <StatTile label="Today's Procurement" value={GOV_STATS.todayProcurement} icon={<Wheat className="size-4" />} tone="success" />
        <StatTile label="Pending Payments" value={GOV_STATS.pendingPayments} icon={<Banknote className="size-4" />} tone="warning" />
        <StatTile label="Avg Waiting Time" value={GOV_STATS.avgWaiting} icon={<Timer className="size-4" />} />
        <StatTile label="Centre Utilization" value={GOV_STATS.utilisation} icon={<AlertTriangle className="size-4" />} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        {/* Map */}
        <section className="surface-card p-5">
          <h2 className="font-display text-xl font-bold">Centre load map</h2>
          <p className="text-sm text-muted-foreground">Green under capacity · Yellow near limit · Red overloaded</p>
          <div className="relative mt-4 h-80 overflow-hidden rounded-3xl border border-border bg-primary-soft/25">
            <div
              className="absolute inset-0 opacity-70"
              style={{
                backgroundImage:
                  "linear-gradient(to right, color-mix(in oklab, var(--border) 60%, transparent) 1px, transparent 1px), linear-gradient(to bottom, color-mix(in oklab, var(--border) 60%, transparent) 1px, transparent 1px)",
                backgroundSize: "40px 40px",
              }}
              aria-hidden
            />
            {GOV_CENTRES.map((c) => (
              <div
                key={c.name}
                className="absolute -translate-x-1/2 -translate-y-1/2"
                style={{ left: `${c.x}%`, top: `${c.y}%` }}
              >
                <span
                  className={cn(
                    "grid size-11 place-items-center rounded-full shadow-lift",
                    statusStyles[c.status],
                  )}
                >
                  <MapPin className="size-5" />
                </span>
                <div className="mt-1 w-40 rounded-2xl border border-border bg-card p-2 shadow-soft">
                  <p className="truncate text-xs font-bold">{c.name}</p>
                  <p className="text-[11px] text-muted-foreground">
                    Queue {c.queue} · Load {c.load}%
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="surface-card p-5">
          <h2 className="font-display text-xl font-bold">Crop-wise procurement</h2>
          <div className="mt-2 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={CROP_DISTRIBUTION}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={60}
                  outerRadius={95}
                  paddingAngle={3}
                >
                  {CROP_DISTRIBUTION.map((_, i) => (
                    <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => [`${v}%`, "Share"]} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <ul className="mt-2 space-y-1 text-sm">
            {CROP_DISTRIBUTION.map((c, i) => (
              <li key={c.name} className="grid grid-cols-[minmax(0,1fr)_auto] gap-2">
                <span className="flex min-w-0 items-center gap-2 text-muted-foreground">
                  <span
                    className="size-2.5 shrink-0 rounded-full"
                    style={{ background: CHART_COLORS[i % CHART_COLORS.length] }}
                  />
                  <span className="truncate">{c.name}</span>
                </span>
                <span className="shrink-0 font-bold">{c.value}%</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Chart title="Daily procurement (Quintals)">
          <BarChart data={DAILY_PROCUREMENT}>
            <CartesianGrid stroke="var(--border)" vertical={false} />
            <XAxis dataKey="day" fontSize={12} stroke="var(--muted-foreground)" tickLine={false} />
            <YAxis fontSize={12} stroke="var(--muted-foreground)" tickLine={false} axisLine={false} />
            <Tooltip contentStyle={tooltipStyle} />
            <Bar dataKey="quintals" name="Quintals" fill="var(--chart-1)" radius={[10, 10, 0, 0]} />
          </BarChart>
        </Chart>

        <Chart title="Weekly farmer arrivals">
          <LineChart data={DAILY_PROCUREMENT}>
            <CartesianGrid stroke="var(--border)" vertical={false} />
            <XAxis dataKey="day" fontSize={12} stroke="var(--muted-foreground)" tickLine={false} />
            <YAxis fontSize={12} stroke="var(--muted-foreground)" tickLine={false} axisLine={false} />
            <Tooltip contentStyle={tooltipStyle} />
            <Line type="monotone" dataKey="farmers" name="Farmers" stroke="var(--chart-2)" strokeWidth={3} />
          </LineChart>
        </Chart>

        <Chart title="Centre-wise load (%)">
          <BarChart data={CENTRE_LOAD}>
            <CartesianGrid stroke="var(--border)" vertical={false} />
            <XAxis dataKey="centre" fontSize={12} stroke="var(--muted-foreground)" tickLine={false} />
            <YAxis fontSize={12} stroke="var(--muted-foreground)" tickLine={false} axisLine={false} />
            <Tooltip contentStyle={tooltipStyle} />
            <Bar dataKey="load" name="Load %" radius={[10, 10, 0, 0]}>
              {CENTRE_LOAD.map((c, i) => (
                <Cell
                  key={i}
                  fill={c.load > 150 ? "var(--destructive)" : c.load > 100 ? "var(--warning)" : "var(--primary)"}
                />
              ))}
            </Bar>
          </BarChart>
        </Chart>

        <Chart title="Average waiting time (min)">
          <LineChart data={WAIT_TIME_TREND}>
            <CartesianGrid stroke="var(--border)" vertical={false} />
            <XAxis dataKey="day" fontSize={12} stroke="var(--muted-foreground)" tickLine={false} />
            <YAxis fontSize={12} stroke="var(--muted-foreground)" tickLine={false} axisLine={false} />
            <Tooltip contentStyle={tooltipStyle} />
            <Line type="monotone" dataKey="minutes" name="Minutes" stroke="var(--chart-4)" strokeWidth={3} />
          </LineChart>
        </Chart>

        <Chart title="Payment delays by stage (days)">
          <BarChart data={PAYMENT_DELAYS} layout="vertical">
            <CartesianGrid stroke="var(--border)" horizontal={false} />
            <XAxis type="number" fontSize={12} stroke="var(--muted-foreground)" tickLine={false} />
            <YAxis
              type="category"
              dataKey="stage"
              fontSize={12}
              width={100}
              stroke="var(--muted-foreground)"
              tickLine={false}
              axisLine={false}
            />
            <Tooltip contentStyle={tooltipStyle} />
            <Bar dataKey="days" name="Days" fill="var(--chart-2)" radius={[0, 10, 10, 0]} />
          </BarChart>
        </Chart>

        <Chart title="Centre utilisation vs queue">
          <BarChart data={CENTRE_LOAD}>
            <CartesianGrid stroke="var(--border)" vertical={false} />
            <XAxis dataKey="centre" fontSize={12} stroke="var(--muted-foreground)" tickLine={false} />
            <YAxis fontSize={12} stroke="var(--muted-foreground)" tickLine={false} axisLine={false} />
            <Tooltip contentStyle={tooltipStyle} />
            <Legend wrapperStyle={{ fontSize: 12 }} />
            <Bar dataKey="queue" name="Queue" fill="var(--chart-3)" radius={[10, 10, 0, 0]} />
            <Bar dataKey="load" name="Load %" fill="var(--chart-1)" radius={[10, 10, 0, 0]} />
          </BarChart>
        </Chart>
      </div>

      <section className="surface-card mt-6 p-5">
        <h2 className="font-display text-xl font-bold">Centre status</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {GOV_CENTRES.map((c) => (
            <div key={c.name} className="rounded-2xl border border-border p-4">
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2">
                <p className="min-w-0 text-sm font-bold leading-snug">{c.name}</p>
                <span
                  className={cn(
                    "shrink-0 rounded-full px-2 py-0.5 text-[11px] font-extrabold",
                    statusStyles[c.status],
                  )}
                >
                  {c.status}
                </span>
              </div>
              <p className="mt-2 font-display text-2xl font-extrabold">{c.load}%</p>
              <p className="text-xs text-muted-foreground">Queue {c.queue} farmers</p>
            </div>
          ))}
        </div>
        <p className="mt-4 text-xs text-muted-foreground">
          Demo data — figures are illustrative prototype values for the Smart India Hackathon demo.
        </p>
      </section>
    </DesktopShell>
  );
}

const tooltipStyle = {
  borderRadius: 16,
  border: "1px solid var(--border)",
  background: "var(--card)",
  fontSize: 12,
} as const;

function Chart({ title, children }: { title: string; children: React.ReactElement }) {
  return (
    <section className="surface-card p-5">
      <h2 className="font-display text-lg font-bold">{title}</h2>
      <div className="mt-3 h-64">
        <ResponsiveContainer width="100%" height="100%">
          {children}
        </ResponsiveContainer>
      </div>
    </section>
  );
}

function Filter({
  value,
  onChange,
  options,
}: {
  value: string;
  onChange: (v: string) => void;
  options: string[];
}) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className="h-10 w-40 rounded-2xl text-sm font-semibold">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {options.map((o) => (
          <SelectItem key={o} value={o}>
            {o}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
