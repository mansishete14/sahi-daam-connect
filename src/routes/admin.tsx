import { createFileRoute } from "@tanstack/react-router";
import {
  ArrowRight,
  Ban,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  LogIn,
  PackageCheck,
  Scale,
  Sparkles,
  Timer,
  TrendingUp,
  Users,
} from "lucide-react";
import { useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { toast } from "sonner";

import { DesktopShell, StatTile } from "@/components/DesktopShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ADMIN_STATS, CONGESTION_FORECAST, QUEUE_ROWS, type QueueRow } from "@/lib/demo-data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Procurement Centre Admin Dashboard — SAHI DAAM" },
      {
        name: "description",
        content:
          "Manage the live token queue, check farmers in, record weights and approve procurement with AI congestion forecasts.",
      },
      { property: "og:title", content: "Procurement Centre Admin — SAHI DAAM" },
      {
        property: "og:description",
        content: "Live queue management and AI congestion prediction for procurement centres.",
      },
    ],
  }),
  component: AdminDashboard,
});

const PROCESS_STEPS = [
  { key: "arrived", label: "Mark Arrived", icon: LogIn },
  { key: "weight", label: "Record Weight", icon: Scale },
  { key: "quality", label: "Quality Check", icon: ClipboardCheck },
  { key: "approve", label: "Approve Procurement", icon: PackageCheck },
  { key: "payment", label: "Generate Payment", icon: CheckCircle2 },
];

function AdminDashboard() {
  const [rows, setRows] = useState<QueueRow[]>(QUEUE_ROWS);
  const [serving, setServing] = useState(38);
  const [open, setOpen] = useState<QueueRow | null>(null);
  const [stepIndex, setStepIndex] = useState(0);
  const [weight, setWeight] = useState("");
  const [slotOpen, setSlotOpen] = useState(true);

  const waiting = rows.filter((r) => r.status === "Waiting" || r.status === "Checked In");

  const setStatus = (token: number, status: QueueRow["status"]) =>
    setRows((rs) => rs.map((r) => (r.token === token ? { ...r, status } : r)));

  const callNext = () => {
    const next = rows.find((r) => r.token > serving && r.status !== "Skipped");
    if (!next) {
      toast.error("No farmers left in the queue");
      return;
    }
    setRows((rs) =>
      rs.map((r) =>
        r.token === serving
          ? { ...r, status: "Completed" }
          : r.token === next.token
            ? { ...r, status: "Serving" }
            : r,
      ),
    );
    setServing(next.token);
    toast.success(`Now serving token #${next.token} — ${next.farmer}`);
  };

  const openFarmer = (r: QueueRow) => {
    setOpen(r);
    setStepIndex(0);
    setWeight(String(r.qty));
  };

  return (
    <DesktopShell role="Procurement Centre Admin">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 pb-6">
        <div className="min-w-0">
          <h1 className="truncate font-display text-3xl font-extrabold">
            Shree Krushi Procurement Centre
          </h1>
          <p className="text-sm text-muted-foreground">
            Nagpur · Capacity 25 farmers/hour · {slotOpen ? "Slots open" : "Slots closed"}
          </p>
        </div>
        <div className="flex shrink-0 gap-2">
          <Button className="rounded-2xl font-bold" onClick={callNext}>
            <ArrowRight className="size-4" /> Call Next Farmer
          </Button>
          <Button
            variant={slotOpen ? "outline" : "secondary"}
            className="rounded-2xl font-bold"
            onClick={() => {
              setSlotOpen((s) => !s);
              toast.success(slotOpen ? "Slot closed for new bookings" : "Slot reopened");
            }}
          >
            <Ban className="size-4" /> {slotOpen ? "Close Slot" : "Open Slot"}
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <StatTile label="Registered Farmers" value={ADMIN_STATS.registeredFarmers} icon={<Users className="size-4" />} />
        <StatTile label="Today's Bookings" value={ADMIN_STATS.todayBookings} icon={<CalendarClock className="size-4" />} />
        <StatTile label="Checked In" value={ADMIN_STATS.checkedIn} icon={<LogIn className="size-4" />} tone="success" />
        <StatTile label="Completed" value={ADMIN_STATS.completed} icon={<CheckCircle2 className="size-4" />} tone="success" />
        <StatTile label="Waiting" value={waiting.length + 13} icon={<Clock className="size-4" />} tone="warning" />
        <StatTile label="Avg Processing" value={`${ADMIN_STATS.avgProcessingMin} min`} icon={<Timer className="size-4" />} />
      </div>

      {/* Live queue */}
      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <section className="surface-card p-5">
          <h2 className="font-display text-xl font-bold">Live Queue</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl bg-primary p-4 text-primary-foreground">
              <p className="text-xs font-bold uppercase tracking-wide opacity-90">Currently Serving</p>
              <p className="font-display text-5xl font-extrabold">#{serving}</p>
            </div>
            <div className="rounded-2xl bg-secondary p-4">
              <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Next</p>
              <p className="font-display text-5xl font-extrabold text-foreground">#{serving + 1}</p>
            </div>
          </div>
          <p className="mt-4 text-xs font-bold uppercase tracking-wide text-muted-foreground">
            Waiting tokens
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {rows
              .filter((r) => r.token > serving + 1)
              .map((r) => (
                <button
                  key={r.token}
                  type="button"
                  onClick={() => openFarmer(r)}
                  className="rounded-2xl border border-border bg-card px-3 py-2 font-display text-lg font-bold hover:border-primary hover:bg-primary-soft"
                >
                  #{r.token}
                </button>
              ))}
          </div>
        </section>

        {/* AI congestion */}
        <section className="rounded-3xl border-2 border-destructive/30 bg-card p-5 shadow-card">
          <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-destructive">
            <Sparkles className="size-4" /> AI Congestion Forecast
          </p>
          <p className="mt-1 font-display text-xl font-extrabold">Centre A · 11 AM – 1 PM</p>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <Mini label="Expected farmers" value="42" />
            <Mini label="Centre capacity" value="25" />
            <Mini label="Predicted load" value="168%" tone="danger" />
            <Mini label="Expected waiting" value="1 hr 35 min" tone="danger" />
          </div>
          <div className="mt-3">
            <Progress value={100} className="h-3 rounded-full" />
            <p className="mt-1 text-xs font-bold text-destructive">HIGH CONGESTION</p>
          </div>
          <div className="mt-3 rounded-2xl bg-primary-soft/60 p-3 text-sm">
            <p className="font-bold text-primary">AI Recommendation</p>
            <p className="text-muted-foreground">
              “Shift 12 farmers to Centre B.” — Wardha Centre: queue 7, expected wait 24 min.
            </p>
          </div>
          <Button
            className="mt-3 w-full rounded-2xl font-bold"
            onClick={() => toast.success("Re-routing request sent to 12 farmers")}
          >
            Apply recommendation
          </Button>
          <div className="mt-4 h-40">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={CONGESTION_FORECAST}>
                <CartesianGrid stroke="var(--border)" vertical={false} />
                <XAxis dataKey="time" fontSize={11} stroke="var(--muted-foreground)" tickLine={false} />
                <YAxis fontSize={11} stroke="var(--muted-foreground)" tickLine={false} axisLine={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Line type="monotone" dataKey="expected" stroke="var(--chart-4)" strokeWidth={3} name="Expected farmers" />
                <Line type="monotone" dataKey="capacity" stroke="var(--primary)" strokeDasharray="6 6" strokeWidth={2} name="Capacity" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Queue table */}
      <section className="surface-card mt-6 overflow-hidden">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-b border-border px-5 py-4">
          <h2 className="min-w-0 font-display text-xl font-bold">Queue Management</h2>
          <p className="shrink-0 text-xs text-muted-foreground">Click a row to run the procurement process</p>
        </div>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Token</TableHead>
                <TableHead>Farmer</TableHead>
                <TableHead>Village</TableHead>
                <TableHead>Crop</TableHead>
                <TableHead>Qty (Qtl)</TableHead>
                <TableHead>Vehicle</TableHead>
                <TableHead>Slot</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((r) => (
                <TableRow key={r.token} className="cursor-pointer" onClick={() => openFarmer(r)}>
                  <TableCell className="font-display text-lg font-bold">#{r.token}</TableCell>
                  <TableCell className="font-semibold">{r.farmer}</TableCell>
                  <TableCell className="text-muted-foreground">{r.village}</TableCell>
                  <TableCell>{r.crop}</TableCell>
                  <TableCell>{r.qty}</TableCell>
                  <TableCell className="text-muted-foreground">{r.vehicle}</TableCell>
                  <TableCell className="text-muted-foreground">{r.slot}</TableCell>
                  <TableCell>
                    <StatusBadge status={r.status} />
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1" onClick={(e) => e.stopPropagation()}>
                      <Button
                        size="sm"
                        variant="secondary"
                        className="rounded-xl text-xs"
                        onClick={() => {
                          setStatus(r.token, "Checked In");
                          toast.success(`Token #${r.token} checked in`);
                        }}
                      >
                        Check-in
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="rounded-xl text-xs"
                        onClick={() => {
                          setStatus(r.token, "Skipped");
                          toast.info(`Token #${r.token} skipped`);
                        }}
                      >
                        Skip
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="rounded-xl text-xs"
                        onClick={() => {
                          setStatus(r.token, "Waiting");
                          toast.info(`Token #${r.token} rescheduled to 2:30 PM`);
                        }}
                      >
                        Reschedule
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </section>

      <section className="surface-card mt-6 p-5">
        <h2 className="flex items-center gap-2 font-display text-xl font-bold">
          <TrendingUp className="size-5 text-primary" /> Hourly arrivals vs capacity
        </h2>
        <div className="mt-4 h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={CONGESTION_FORECAST}>
              <CartesianGrid stroke="var(--border)" vertical={false} />
              <XAxis dataKey="time" fontSize={12} stroke="var(--muted-foreground)" tickLine={false} />
              <YAxis fontSize={12} stroke="var(--muted-foreground)" tickLine={false} axisLine={false} />
              <Tooltip contentStyle={tooltipStyle} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="expected" name="Expected farmers" fill="var(--chart-4)" radius={[8, 8, 0, 0]} />
              <Bar dataKey="capacity" name="Capacity" fill="var(--primary)" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Procurement process dialog */}
      <Dialog open={!!open} onOpenChange={(v) => !v && setOpen(null)}>
        <DialogContent className="max-w-lg rounded-3xl">
          {open && (
            <>
              <DialogHeader>
                <DialogTitle className="font-display text-2xl font-extrabold">
                  {open.farmer} · Token #{open.token}
                </DialogTitle>
                <DialogDescription>
                  {open.crop} · {open.qty} Quintals · {open.vehicle} · {open.village}
                </DialogDescription>
              </DialogHeader>

              <Progress
                value={Math.round((stepIndex / PROCESS_STEPS.length) * 100)}
                className="h-2.5 rounded-full"
              />

              <ol className="space-y-2">
                {PROCESS_STEPS.map((s, i) => {
                  const done = i < stepIndex;
                  const active = i === stepIndex;
                  const Icon = s.icon;
                  return (
                    <li
                      key={s.key}
                      className={cn(
                        "grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-2xl border p-3",
                        done
                          ? "border-success/30 bg-success/10"
                          : active
                            ? "border-primary bg-primary-soft/50"
                            : "border-border",
                      )}
                    >
                      <span
                        className={cn(
                          "grid size-9 shrink-0 place-items-center rounded-2xl",
                          done
                            ? "bg-success text-success-foreground"
                            : active
                              ? "bg-primary text-primary-foreground"
                              : "bg-muted text-muted-foreground",
                        )}
                      >
                        <Icon className="size-4" />
                      </span>
                      <span className="min-w-0 font-semibold">{s.label}</span>
                      {active && (
                        <Button
                          size="sm"
                          className="shrink-0 rounded-xl font-bold"
                          onClick={() => {
                            setStepIndex((n) => n + 1);
                            if (s.key === "arrived") setStatus(open.token, "Processing");
                            if (s.key === "payment") {
                              setStatus(open.token, "Completed");
                              toast.success(
                                `Payment of ₹${(open.qty * 5250).toLocaleString("en-IN")} generated for ${open.farmer}`,
                              );
                            } else {
                              toast.success(`${s.label} done`);
                            }
                          }}
                        >
                          Confirm
                        </Button>
                      )}
                      {done && <CheckCircle2 className="size-5 shrink-0 text-success" />}
                    </li>
                  );
                })}
              </ol>

              {stepIndex === 1 && (
                <div className="space-y-2 rounded-2xl border border-border p-4">
                  <p className="text-sm font-bold">Recorded weight (Quintals)</p>
                  <Input
                    value={weight}
                    onChange={(e) => setWeight(e.target.value)}
                    inputMode="decimal"
                    className="h-12 rounded-2xl text-lg font-bold"
                  />
                </div>
              )}

              {stepIndex >= PROCESS_STEPS.length && (
                <div className="rounded-2xl bg-success/10 p-4 text-sm font-bold text-success">
                  Procurement complete. Payment record generated and shared with the farmer.
                </div>
              )}
            </>
          )}
        </DialogContent>
      </Dialog>
    </DesktopShell>
  );
}

const tooltipStyle = {
  borderRadius: 16,
  border: "1px solid var(--border)",
  background: "var(--card)",
  fontSize: 12,
} as const;

function Mini({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone?: "danger";
}) {
  return (
    <div className="rounded-2xl bg-secondary p-3">
      <p className="text-[11px] font-bold uppercase tracking-wide text-muted-foreground">{label}</p>
      <p
        className={cn(
          "font-display text-xl font-extrabold",
          tone === "danger" ? "text-destructive" : "text-foreground",
        )}
      >
        {value}
      </p>
    </div>
  );
}

function StatusBadge({ status }: { status: QueueRow["status"] }) {
  const map: Record<QueueRow["status"], string> = {
    Serving: "bg-primary text-primary-foreground",
    Processing: "bg-warning/25 text-warning-foreground",
    "Checked In": "bg-success/15 text-success",
    Waiting: "bg-muted text-muted-foreground",
    Completed: "bg-success text-success-foreground",
    Skipped: "bg-destructive/10 text-destructive",
  };
  return <Badge className={cn("rounded-full border-0 font-bold", map[status])}>{status}</Badge>;
}
