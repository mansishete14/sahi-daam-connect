import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, Headphones, PhoneCall, Search, Ticket } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Brand } from "@/components/Brand";
import { BookingForm, type BookingFormValues } from "@/components/BookingForm";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createBooking, lookupBooking } from "@/lib/bookings.functions";
import { HELPLINE_HOURS, HELPLINE_NUMBER } from "@/lib/sahi-config";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/helpline")({
  head: () => ({
    meta: [
      { title: "शेतकरी हेल्पलाइन — SAHI DAAM Farmer Helpline" },
      {
        name: "description",
        content:
          "No smartphone? Call the SAHI DAAM farmer helpline and an operator books your procurement slot and reads out your token number.",
      },
      { property: "og:title", content: "शेतकरी हेल्पलाइन — SAHI DAAM" },
      {
        property: "og:description",
        content: "Operator-assisted procurement slot booking for farmers without a smartphone.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HelplinePage,
});

type Tab = "call" | "operator" | "status";

function HelplinePage() {
  const [tab, setTab] = useState<Tab>("call");
  const navigate = useNavigate();
  const book = useServerFn(createBooking);
  const lookup = useServerFn(lookupBooking);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ token: string; ahead: number; slot: string } | null>(null);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<string | null>(null);

  const submit = async (v: BookingFormValues) => {
    setBusy(true);
    try {
      const r = await book({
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
          source: "HELPLINE",
        },
      });
      setResult({ token: r.tokenNo, ahead: r.ahead, slot: r.slotTime });
      toast.success(`टोकन तयार: ${r.tokenNo}`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "बुकिंग होऊ शकली नाही");
    } finally {
      setBusy(false);
    }
  };

  const check = async () => {
    if (query.trim().length < 3) {
      toast.error("टोकन नंबर किंवा मोबाईल नंबर टाका");
      return;
    }
    setBusy(true);
    try {
      const r = await lookup({ data: { query } });
      setStatus(
        r.found
          ? `टोकन ${r.booking.token_no} · ${r.booking.slot_time} · तुमच्या आधी ${r.ahead} शेतकरी · स्थिती ${r.booking.status} · पेमेंट ${r.booking.payment_status}`
          : "या नंबरवर बुकिंग सापडली नाही.",
      );
    } catch {
      toast.error("माहिती मिळाली नाही");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="field-grain min-h-screen bg-background">
      <div className="mx-auto w-full max-w-md px-5 pb-16 pt-6">
        <div className="flex items-center justify-between">
          <Brand size="sm" />
          <Button variant="ghost" size="sm" className="rounded-2xl" onClick={() => navigate({ to: "/" })}>
            <ArrowLeft className="size-4" /> मागे
          </Button>
        </div>

        <div className="mt-6 text-center">
          <div className="mx-auto grid size-20 place-items-center rounded-4xl bg-primary text-primary-foreground shadow-lift">
            <Headphones className="size-10" />
          </div>
          <h1 className="mt-4 font-display text-3xl font-extrabold">शेतकरी हेल्पलाइन</h1>
          <p className="text-sm font-semibold text-primary">Farmer Helpline</p>
          <p className="mx-auto mt-2 max-w-xs text-sm text-muted-foreground">
            स्मार्टफोन नाही? काळजी नको. फोन करा — ऑपरेटर तुमचा स्लॉट बुक करून टोकन नंबर सांगेल.
          </p>
        </div>

        <div className="mt-6 grid grid-cols-3 gap-2">
          {(
            [
              ["call", "📞 फोन करा"],
              ["operator", "📝 ऑपरेटर बुकिंग"],
              ["status", "🔎 टोकन पहा"],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={cn(
                "rounded-2xl border px-2 py-3 text-xs font-bold",
                tab === key ? "border-primary bg-primary-soft text-primary" : "border-border bg-card",
              )}
            >
              {label}
            </button>
          ))}
        </div>

        {tab === "call" && (
          <div className="surface-card mt-5 p-5 text-center">
            <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
              हेल्पलाइन नंबर
            </p>
            <p className="mt-2 break-all font-display text-3xl font-extrabold text-primary">
              {HELPLINE_NUMBER}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">{HELPLINE_HOURS}</p>
            <Button
              asChild
              size="lg"
              className="mt-5 h-16 w-full rounded-2xl text-lg font-bold"
            >
              <a href={`tel:${HELPLINE_NUMBER}`}>
                <PhoneCall className="size-6" /> आत्ता कॉल करा
              </a>
            </Button>
            <ul className="mt-5 space-y-2 text-left text-sm text-muted-foreground">
              <li>1. नाव, गाव, पीक आणि प्रमाण सांगा.</li>
              <li>2. ऑपरेटर केंद्र आणि वेळ ठरवून बुकिंग करेल.</li>
              <li>3. तुमचा टोकन नंबर फोनवर सांगितला जाईल.</li>
              <li>4. सर्व टोकन एकाच रांगेत — अ‍ॅप, हेल्पलाइन, IVR.</li>
            </ul>
            <Button asChild variant="ghost" className="mt-4 w-full rounded-2xl font-semibold">
              <Link to="/ivr">बटण फोन आहे? IVR वापरा ☎️</Link>
            </Button>
          </div>
        )}

        {tab === "operator" && (
          <div className="surface-card mt-5 p-5">
            <p className="text-sm font-bold">ऑपरेटर बुकिंग फॉर्म</p>
            <p className="mb-4 text-xs text-muted-foreground">
              शेतकऱ्याच्या वतीने बुकिंग — स्रोत HELPLINE म्हणून नोंदवले जाते.
            </p>
            {result ? (
              <div className="rounded-3xl border-2 border-primary bg-primary-soft/50 p-5 text-center">
                <Ticket className="mx-auto size-8 text-primary" />
                <p className="mt-2 text-sm font-bold">तुमचा टोकन नंबर</p>
                <p className="font-display text-4xl font-extrabold text-primary">{result.token}</p>
                <p className="mt-2 text-sm">तुमचा स्लॉट: {result.slot}</p>
                <p className="text-sm">तुमच्या आधी {result.ahead} शेतकरी आहेत.</p>
                <Button
                  variant="secondary"
                  className="mt-4 h-12 w-full rounded-2xl font-bold"
                  onClick={() => setResult(null)}
                >
                  नवीन बुकिंग
                </Button>
              </div>
            ) : (
              <BookingForm
                defaultSource="HELPLINE"
                submitting={busy}
                submitLabel="बुकिंग करा व टोकन द्या"
                onSubmit={submit}
              />
            )}
          </div>
        )}

        {tab === "status" && (
          <div className="surface-card mt-5 space-y-4 p-5">
            <p className="text-sm font-bold">टोकन / रांग / पेमेंट स्थिती</p>
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="SD-001 किंवा मोबाईल नंबर"
              className="h-14 rounded-2xl text-center text-lg font-bold"
            />
            <Button
              size="lg"
              disabled={busy}
              onClick={check}
              className="h-14 w-full rounded-2xl text-base font-bold"
            >
              <Search className="size-5" /> पहा
            </Button>
            {status && (
              <p className="rounded-2xl bg-secondary p-4 text-sm font-semibold leading-relaxed">
                {status}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
