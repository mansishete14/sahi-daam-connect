import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import {
  BarChart3,
  ClipboardList,
  LogOut,
  Plus,
  RefreshCw,
  Search,
  X,
} from "lucide-react";
import { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { toast } from "sonner";

import { Brand } from "@/components/Brand";
import { BookingForm, type BookingFormValues } from "@/components/BookingForm";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import {
  BOOKING_SOURCES,
  BOOKING_STATES,
  CENTRE_OPTIONS,
  CROP_OPTIONS,
  PAYMENT_STATES,
  QUALITY_STATES,
  SLOT_OPTIONS,
  SOURCE_META,
  STATUS_LABEL,
  type BookingRow,
} from "@/lib/booking-shared";
import {
  createBookingAsStaff,
  getStaffProfile,
  listBookings,
  updateBooking,
} from "@/lib/bookings.functions";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/portal")({
  head: () => ({
    meta: [
      { title: "एकत्रित व्यवस्थापक पोर्टल — SAHI DAAM Admin Portal" },
      {
        name: "description",
        content:
          "One unified SAHI DAAM dashboard for App, Helpline and IVR bookings: token queue management, weight, quality, payment status and analytics.",
      },
      { property: "og:title", content: "एकत्रित व्यवस्थापक पोर्टल — SAHI DAAM" },
      {
        property: "og:description",
        content: "Unified queue, booking management and analytics across App, Helpline and IVR.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PortalPage,
});

const SOURCE_COLORS: Record<string, string> = {
  APP: "oklch(0.55 0.13 150)",
  HELPLINE: "oklch(0.68 0.14 70)",
  IVR: "oklch(0.6 0.12 250)",
};

type Tab = "queue" | "analytics";

function PortalPage() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const fetchList = useServerFn(listBookings);
  const fetchProfile = useServerFn(getStaffProfile);
  const patchFn = useServerFn(updateBooking);
  const createFn = useServerFn(createBookingAsStaff);

  const [tab, setTab] = useState<Tab>("queue");
  const [adding, setAdding] = useState(false);
  const [search, setSearch] = useState("");
  const [f, setF] = useState({ date: "", centreId: "", crop: "", source: "", status: "" });
  const [openId, setOpenId] = useState<string | null>(null);

  const bookings = useQuery({ queryKey: ["bookings"], queryFn: () => fetchList({}) });
  const profile = useQuery({ queryKey: ["staff"], queryFn: () => fetchProfile({}) });

  const patch = useMutation({
    mutationFn: (vars: { id: string; patch: Record<string, unknown> }) => patchFn({ data: vars }),
    onSuccess: () => {
      toast.success("अपडेट झाले");
      void qc.invalidateQueries({ queryKey: ["bookings"] });
    },
    onError: (e: unknown) => toast.error(e instanceof Error ? e.message : "अपडेट झाले नाही"),
  });

  const create = useMutation({
    mutationFn: (v: BookingFormValues) =>
      createFn({
        data: {
          farmerName: v.farmerName,
          mobile: v.mobile,
          farmerId: v.farmerId || null,
          village: v.village || null,
          crop: v.crop,
          quantity: v.quantity,
          centreId: v.centreId,
          bookingDate: v.bookingDate,
          slotTime: v.slotTime,
          source: v.source,
        },
      }),
    onSuccess: (r) => {
      toast.success(`टोकन तयार: ${r.tokenNo}`);
      setAdding(false);
      void qc.invalidateQueries({ queryKey: ["bookings"] });
    },
    onError: (e: unknown) => toast.error(e instanceof Error ? e.message : "बुकिंग झाली नाही"),
  });

  const rows: BookingRow[] = bookings.data ?? [];
  const today = new Date().toISOString().slice(0, 10);

  const stats = useMemo(() => {
    const by = (s: string) => rows.filter((r) => r.source === s).length;
    return {
      total: rows.length,
      app: by("APP"),
      helpline: by("HELPLINE"),
      ivr: by("IVR"),
      today: rows.filter((r) => r.booking_date === today).length,
      waiting: rows.filter((r) => ["PENDING", "CONFIRMED", "ARRIVED"].includes(r.status)).length,
      completed: rows.filter((r) => r.status === "COMPLETED").length,
      pendingPay: rows.filter((r) => r.payment_status !== "PAID").length,
    };
  }, [rows, today]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((r) => {
      if (f.date && r.booking_date !== f.date) return false;
      if (f.centreId && r.centre_id !== f.centreId) return false;
      if (f.crop && r.crop !== f.crop) return false;
      if (f.source && r.source !== f.source) return false;
      if (f.status && r.status !== f.status) return false;
      if (!q) return true;
      return (
        r.token_no.toLowerCase().includes(q) ||
        r.farmer_name.toLowerCase().includes(q) ||
        r.mobile.includes(q)
      );
    });
  }, [rows, f, search]);

  const analytics = useMemo(() => {
    const group = (key: (r: BookingRow) => string) => {
      const m = new Map<string, number>();
      rows.forEach((r) => m.set(key(r), (m.get(key(r)) ?? 0) + 1));
      return [...m.entries()].map(([name, value]) => ({ name, value }));
    };
    return {
      bySource: BOOKING_SOURCES.map((s) => ({
        name: s,
        value: rows.filter((r) => r.source === s).length,
      })),
      daily: group((r) => r.booking_date).sort((a, b) => a.name.localeCompare(b.name)),
      centre: group((r) => r.centre_name.split(",")[0]!.replace(" Procurement Centre", "")),
      crop: group((r) => r.crop),
      progress: [
        { name: "Completed", value: rows.filter((r) => r.status === "COMPLETED").length },
        { name: "Pending", value: rows.filter((r) => r.status !== "COMPLETED").length },
      ],
      payment: PAYMENT_STATES.map((p) => ({
        name: p,
        value: rows.filter((r) => r.payment_status === p).length,
      })),
    };
  }, [rows]);

  const signOut = async () => {
    await supabase.auth.signOut();
    qc.clear();
    navigate({ to: "/auth" });
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-4 py-3">
          <Brand size="sm" />
          <span className="rounded-full bg-primary-soft px-3 py-1 text-xs font-bold text-primary">
            व्यवस्थापक पोर्टल
          </span>
          <div className="ml-auto flex items-center gap-2">
            <span className="hidden max-w-[180px] truncate text-xs font-semibold text-muted-foreground sm:block">
              {profile.data?.email} · {profile.data?.roles.join(", ") || "staff"}
            </span>
            <Button
              variant="ghost"
              size="sm"
              className="rounded-2xl"
              onClick={() => void qc.invalidateQueries({ queryKey: ["bookings"] })}
            >
              <RefreshCw className="size-4" />
            </Button>
            <Button variant="secondary" size="sm" className="rounded-2xl" onClick={() => void signOut()}>
              <LogOut className="size-4" /> बाहेर
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-5 px-4 py-5">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <StatCard label="एकूण बुकिंग / Total" value={stats.total} />
          <StatCard label="📱 App" value={stats.app} />
          <StatCard label="📞 Helpline" value={stats.helpline} />
          <StatCard label="☎️ IVR" value={stats.ivr} />
          <StatCard label="आजचे टोकन / Today" value={stats.today} />
          <StatCard label="वाट पाहणारे / Waiting" value={stats.waiting} />
          <StatCard label="पूर्ण / Completed" value={stats.completed} />
          <StatCard label="पेमेंट बाकी / Pending pay" value={stats.pendingPay} />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant={tab === "queue" ? "default" : "secondary"}
            className="rounded-2xl font-bold"
            onClick={() => setTab("queue")}
          >
            <ClipboardList className="size-4" /> रांग व बुकिंग
          </Button>
          <Button
            variant={tab === "analytics" ? "default" : "secondary"}
            className="rounded-2xl font-bold"
            onClick={() => setTab("analytics")}
          >
            <BarChart3 className="size-4" /> विश्लेषण
          </Button>
          <Button className="ml-auto rounded-2xl font-bold" onClick={() => setAdding((a) => !a)}>
            {adding ? <X className="size-4" /> : <Plus className="size-4" />} नवीन बुकिंग
          </Button>
        </div>

        {adding && (
          <section className="surface-card p-5">
            <p className="mb-4 text-sm font-bold">➕ नवीन बुकिंग जोडा (Add new booking)</p>
            <BookingForm
              allowSourceChange
              defaultSource="HELPLINE"
              submitting={create.isPending}
              submitLabel="बुकिंग करा"
              onSubmit={(v) => create.mutate(v)}
            />
          </section>
        )}

        {tab === "queue" && (
          <>
            <section className="surface-card space-y-3 p-4">
              <div className="flex items-center gap-2 rounded-2xl border border-input bg-background px-3">
                <Search className="size-4 shrink-0 text-muted-foreground" />
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="टोकन नंबर / शेतकरी नाव / मोबाईल"
                  className="h-12 border-0 bg-transparent px-0 font-semibold shadow-none focus-visible:ring-0"
                />
              </div>
              <div className="grid gap-2 sm:grid-cols-5">
                <input
                  type="date"
                  value={f.date}
                  onChange={(e) => setF({ ...f, date: e.target.value })}
                  className="h-11 rounded-2xl border border-input bg-background px-3 text-sm font-semibold"
                />
                <Select
                  value={f.centreId}
                  onChange={(v) => setF({ ...f, centreId: v })}
                  placeholder="सर्व केंद्रे"
                  options={CENTRE_OPTIONS.map((c) => ({ value: c.id, label: c.name }))}
                />
                <Select
                  value={f.crop}
                  onChange={(v) => setF({ ...f, crop: v })}
                  placeholder="सर्व पिके"
                  options={CROP_OPTIONS.map((c) => ({ value: c, label: c }))}
                />
                <Select
                  value={f.source}
                  onChange={(v) => setF({ ...f, source: v })}
                  placeholder="सर्व स्रोत"
                  options={BOOKING_SOURCES.map((s) => ({ value: s, label: `${SOURCE_META[s].icon} ${s}` }))}
                />
                <Select
                  value={f.status}
                  onChange={(v) => setF({ ...f, status: v })}
                  placeholder="सर्व स्थिती"
                  options={BOOKING_STATES.map((s) => ({ value: s, label: s }))}
                />
              </div>
              <p className="text-xs font-semibold text-muted-foreground">
                {filtered.length} बुकिंग · एकच रांग (APP + HELPLINE + IVR)
              </p>
            </section>

            {bookings.isLoading && <p className="text-sm text-muted-foreground">लोड होत आहे...</p>}
            {bookings.isError && (
              <p className="text-sm font-semibold text-destructive">
                बुकिंग लोड होऊ शकली नाही. तुमच्या खात्याला कर्मचारी परवानगी आहे का तपासा.
              </p>
            )}

            <div className="space-y-3">
              {filtered.map((r) => (
                <BookingCard
                  key={r.id}
                  row={r}
                  open={openId === r.id}
                  onToggle={() => setOpenId(openId === r.id ? null : r.id)}
                  onPatch={(p) => patch.mutate({ id: r.id, patch: p })}
                  saving={patch.isPending}
                />
              ))}
            </div>
          </>
        )}

        {tab === "analytics" && (
          <div className="grid gap-4 lg:grid-cols-2">
            <Panel title="स्रोतानुसार बुकिंग / Bookings by source">
              <ResponsiveContainer width="100%" height={240}>
                <PieChart>
                  <Pie data={analytics.bySource} dataKey="value" nameKey="name" outerRadius={80} label>
                    {analytics.bySource.map((s) => (
                      <Cell key={s.name} fill={SOURCE_COLORS[s.name]} />
                    ))}
                  </Pie>
                  <Legend />
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </Panel>
            <Panel title="दैनिक बुकिंग / Daily bookings">
              <SimpleBar data={analytics.daily} />
            </Panel>
            <Panel title="केंद्रानुसार / Centre-wise">
              <SimpleBar data={analytics.centre} />
            </Panel>
            <Panel title="पिकानुसार / Crop-wise">
              <SimpleBar data={analytics.crop} />
            </Panel>
            <Panel title="पूर्ण विरुद्ध प्रलंबित / Completed vs Pending">
              <SimpleBar data={analytics.progress} />
            </Panel>
            <Panel title="पेमेंट स्थिती / Payment status">
              <SimpleBar data={analytics.payment} />
            </Panel>
          </div>
        )}

        <p className="pb-6 text-center text-xs text-muted-foreground">
          <Link to="/admin" className="font-semibold underline">
            केंद्र डॅशबोर्ड
          </Link>{" "}
          ·{" "}
          <Link to="/gov" className="font-semibold underline">
            जिल्हा डॅशबोर्ड
          </Link>{" "}
          ·{" "}
          <Link to="/helpline" className="font-semibold underline">
            हेल्पलाइन
          </Link>{" "}
          ·{" "}
          <Link to="/ivr" className="font-semibold underline">
            IVR
          </Link>
        </p>
      </main>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="surface-card p-4">
      <p className="truncate text-[11px] font-bold uppercase tracking-wide text-muted-foreground">
        {label}
      </p>
      <p className="font-display text-3xl font-extrabold text-primary">{value}</p>
    </div>
  );
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="surface-card p-4">
      <p className="mb-3 text-sm font-bold">{title}</p>
      {children}
    </section>
  );
}

function SimpleBar({ data }: { data: { name: string; value: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={240}>
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
        <XAxis dataKey="name" tick={{ fontSize: 11 }} interval={0} angle={-15} height={50} />
        <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
        <Tooltip />
        <Bar dataKey="value" radius={[8, 8, 0, 0]} fill="oklch(0.55 0.13 150)" />
      </BarChart>
    </ResponsiveContainer>
  );
}

function Select({
  value,
  onChange,
  options,
  placeholder,
}: {
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
  placeholder: string;
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="h-11 w-full rounded-2xl border border-input bg-background px-3 text-sm font-semibold"
    >
      <option value="">{placeholder}</option>
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}

function BookingCard({
  row,
  open,
  onToggle,
  onPatch,
  saving,
}: {
  row: BookingRow;
  open: boolean;
  onToggle: () => void;
  onPatch: (patch: Record<string, unknown>) => void;
  saving: boolean;
}) {
  const [weight, setWeight] = useState(row.weight_qtl?.toString() ?? "");
  const [queuePos, setQueuePos] = useState(row.queue_position?.toString() ?? "");

  return (
    <article className="surface-card overflow-hidden">
      <button
        type="button"
        onClick={onToggle}
        className="grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 p-4 text-left"
      >
        <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-primary-soft text-primary">
          <span className="text-xs font-extrabold">{row.token_no}</span>
        </span>
        <span className="min-w-0">
          <span className="block truncate font-bold">
            {row.farmer_name} · {row.mobile}
          </span>
          <span className="block truncate text-xs text-muted-foreground">
            {SOURCE_META[row.source].icon} {row.source} · {row.crop} {row.quantity} Qtl ·{" "}
            {row.booking_date} {row.slot_time} · रांग {row.queue_position ?? "-"}
          </span>
          <span className="block truncate text-xs text-muted-foreground">{row.centre_name}</span>
        </span>
        <span className="shrink-0 rounded-full bg-secondary px-3 py-1 text-[11px] font-bold">
          {STATUS_LABEL[row.status]}
        </span>
      </button>

      {open && (
        <div className="grid gap-3 border-t border-border bg-secondary/40 p-4 sm:grid-cols-2">
          <Labeled label="बुकिंग स्थिती / Status">
            <Select
              value={row.status}
              placeholder={row.status}
              onChange={(v) => onPatch({ status: v })}
              options={BOOKING_STATES.map((s) => ({ value: s, label: STATUS_LABEL[s] }))}
            />
          </Labeled>
          <Labeled label="गुणवत्ता / Quality">
            <Select
              value={row.quality_status}
              placeholder={row.quality_status}
              onChange={(v) => onPatch({ quality_status: v })}
              options={QUALITY_STATES.map((s) => ({ value: s, label: s }))}
            />
          </Labeled>
          <Labeled label="पेमेंट / Payment">
            <Select
              value={row.payment_status}
              placeholder={row.payment_status}
              onChange={(v) => onPatch({ payment_status: v })}
              options={PAYMENT_STATES.map((s) => ({ value: s, label: s }))}
            />
          </Labeled>
          <Labeled label="वेळ / Slot">
            <Select
              value={row.slot_time}
              placeholder={row.slot_time}
              onChange={(v) => onPatch({ slot_time: v })}
              options={SLOT_OPTIONS.map((s) => ({ value: s, label: s }))}
            />
          </Labeled>
          <Labeled label="तारीख / Date">
            <input
              type="date"
              defaultValue={row.booking_date}
              onChange={(e) => onPatch({ booking_date: e.target.value })}
              className="h-11 w-full rounded-2xl border border-input bg-background px-3 text-sm font-semibold"
            />
          </Labeled>
          <Labeled label="केंद्र / Centre">
            <Select
              value={row.centre_id}
              placeholder={row.centre_name}
              onChange={(v) => onPatch({ centre_id: v })}
              options={CENTRE_OPTIONS.map((c) => ({ value: c.id, label: c.name }))}
            />
          </Labeled>
          <Labeled label="वजन (क्विंटल) / Weight">
            <div className="flex gap-2">
              <Input
                value={weight}
                inputMode="decimal"
                onChange={(e) => setWeight(e.target.value)}
                className="h-11 rounded-2xl"
              />
              <Button
                className="h-11 rounded-2xl font-bold"
                disabled={saving}
                onClick={() => onPatch({ weight_qtl: weight === "" ? null : Number(weight) })}
              >
                जतन
              </Button>
            </div>
          </Labeled>
          <Labeled label="रांग क्रमांक / Queue position">
            <div className="flex gap-2">
              <Input
                value={queuePos}
                inputMode="numeric"
                onChange={(e) => setQueuePos(e.target.value)}
                className="h-11 rounded-2xl"
              />
              <Button
                className="h-11 rounded-2xl font-bold"
                disabled={saving}
                onClick={() => onPatch({ queue_position: Number(queuePos) })}
              >
                जतन
              </Button>
            </div>
          </Labeled>

          <div className="flex flex-wrap gap-2 sm:col-span-2">
            <Quick label="✅ निश्चित करा" onClick={() => onPatch({ status: "CONFIRMED" })} />
            <Quick label="📍 पोहोचले" onClick={() => onPatch({ status: "ARRIVED" })} />
            <Quick label="⚖️ माल घेतला" onClick={() => onPatch({ status: "RECEIVED" })} />
            <Quick label="🏁 पूर्ण" onClick={() => onPatch({ status: "COMPLETED" })} />
            <Quick label="💰 पेमेंट झाले" onClick={() => onPatch({ payment_status: "PAID" })} />
            <Quick
              label="❌ रद्द करा"
              destructive
              onClick={() => onPatch({ status: "CANCELLED" })}
            />
          </div>
        </div>
      )}
    </article>
  );
}

function Labeled({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <p className="text-xs font-bold text-muted-foreground">{label}</p>
      {children}
    </div>
  );
}

function Quick({
  label,
  onClick,
  destructive,
}: {
  label: string;
  onClick: () => void;
  destructive?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "rounded-2xl border px-4 py-2.5 text-sm font-bold",
        destructive
          ? "border-destructive/40 bg-destructive/10 text-destructive"
          : "border-border bg-card",
      )}
    >
      {label}
    </button>
  );
}
