import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, Delete, PhoneCall, PhoneOff, Volume2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Brand } from "@/components/Brand";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  CENTRE_OPTIONS,
  CROP_OPTIONS,
  SLOT_OPTIONS,
  todayISO,
} from "@/lib/booking-shared";
import { createBooking, lookupBooking } from "@/lib/bookings.functions";
import { CENTRES } from "@/lib/demo-data";
import { HELPLINE_NUMBER, IVR_LANGUAGES, IVR_MENU, IVR_NUMBER } from "@/lib/sahi-config";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/ivr")({
  head: () => ({
    meta: [
      { title: "IVR कॉल सेवा — SAHI DAAM for button phones" },
      {
        name: "description",
        content:
          "Farmers with basic keypad phones can call SAHI DAAM, choose a language and book a procurement slot, check token, queue or payment — token sent by SMS.",
      },
      { property: "og:title", content: "IVR कॉल सेवा — SAHI DAAM" },
      {
        property: "og:description",
        content: "Keypad-phone procurement booking through the SAHI DAAM voice menu.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: IvrPage,
});

type Lang = "mr" | "hi" | "en";
type Screen =
  | "idle"
  | "lang"
  | "menu"
  | "book"
  | "token"
  | "status"
  | "payment"
  | "centres"
  | "operator";

const BOOK_STEPS = ["name", "mobile", "village", "crop", "quantity", "centre", "slot"] as const;
type BookStep = (typeof BOOK_STEPS)[number];

const PROMPTS: Record<BookStep, Record<Lang, string>> = {
  name: {
    mr: "कृपया तुमचे नाव सांगा.",
    hi: "कृपया अपना नाम बताइए.",
    en: "Please say your name.",
  },
  mobile: {
    mr: "तुमचा 10 अंकी मोबाईल नंबर दाबा.",
    hi: "अपना 10 अंकों का मोबाइल नंबर दबाइए.",
    en: "Enter your 10 digit mobile number.",
  },
  village: {
    mr: "तुमच्या गावाचे नाव सांगा.",
    hi: "अपने गाँव का नाम बताइए.",
    en: "Say your village name.",
  },
  crop: {
    mr: "पिकाचा क्रमांक दाबा.",
    hi: "फसल का नंबर दबाइए.",
    en: "Press the number of your crop.",
  },
  quantity: {
    mr: "क्विंटलमध्ये प्रमाण दाबा.",
    hi: "क्विंटल में मात्रा दबाइए.",
    en: "Enter the quantity in quintals.",
  },
  centre: {
    mr: "खरेदी केंद्राचा क्रमांक दाबा.",
    hi: "खरीद केंद्र का नंबर दबाइए.",
    en: "Press the number of your procurement centre.",
  },
  slot: {
    mr: "वेळेचा क्रमांक दाबा.",
    hi: "समय का नंबर दबाइए.",
    en: "Press the number of your time slot.",
  },
};

function IvrPage() {
  const [screen, setScreen] = useState<Screen>("idle");
  const [lang, setLang] = useState<Lang>("mr");
  const [step, setStep] = useState<BookStep>("name");
  const [digits, setDigits] = useState("");
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({
    farmerName: "",
    mobile: "",
    village: "",
    crop: CROP_OPTIONS[0]!,
    quantity: "15",
    centreId: CENTRE_OPTIONS[0]!.id,
    slotTime: SLOT_OPTIONS[2]!,
  });
  const [ticket, setTicket] = useState<{ token: string; ahead: number; slot: string; sms: boolean } | null>(
    null,
  );
  const [readout, setReadout] = useState<string | null>(null);

  const book = useServerFn(createBooking);
  const lookup = useServerFn(lookupBooking);

  const hangUp = () => {
    setScreen("idle");
    setDigits("");
    setText("");
    setStep("name");
    setTicket(null);
    setReadout(null);
  };

  const startBooking = () => {
    setStep("name");
    setDigits("");
    setText("");
    setForm((f) => ({ ...f, farmerName: "", mobile: "", village: "" }));
    setScreen("book");
  };

  const finishBooking = async (finalForm: typeof form) => {
    setBusy(true);
    try {
      const r = await book({
        data: {
          farmerName: finalForm.farmerName,
          mobile: finalForm.mobile,
          village: finalForm.village || null,
          farmerId: null,
          crop: finalForm.crop,
          quantity: finalForm.quantity,
          centreId: finalForm.centreId,
          bookingDate: todayISO(),
          slotTime: finalForm.slotTime,
          source: "IVR",
        },
      });
      setTicket({ token: r.tokenNo, ahead: r.ahead, slot: r.slotTime, sms: r.smsSent });
      setScreen("token");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "बुकिंग होऊ शकली नाही");
    } finally {
      setBusy(false);
    }
  };

  const nextStep = (value: string) => {
    const patch: Partial<typeof form> = {};
    if (step === "name") patch.farmerName = value;
    if (step === "mobile") patch.mobile = value;
    if (step === "village") patch.village = value;
    if (step === "crop") patch.crop = CROP_OPTIONS[Number(value) - 1] ?? CROP_OPTIONS[0]!;
    if (step === "quantity") patch.quantity = value;
    if (step === "centre")
      patch.centreId = (CENTRE_OPTIONS[Number(value) - 1] ?? CENTRE_OPTIONS[0]!).id;
    if (step === "slot") patch.slotTime = SLOT_OPTIONS[Number(value) - 1] ?? SLOT_OPTIONS[2]!;

    const merged = { ...form, ...patch };
    setForm(merged);
    setDigits("");
    setText("");

    const idx = BOOK_STEPS.indexOf(step);
    if (idx === BOOK_STEPS.length - 1) {
      void finishBooking(merged);
    } else {
      setStep(BOOK_STEPS[idx + 1]!);
    }
  };

  const runLookup = async (kind: "status" | "payment") => {
    const q = digits;
    if (q.replace(/\D/g, "").length < 3) {
      toast.error("मोबाईल नंबर दाबा");
      return;
    }
    setBusy(true);
    try {
      const r = await lookup({ data: { query: q } });
      if (!r.found) {
        setReadout("या नंबरवर कोणतीही बुकिंग सापडली नाही.");
      } else if (kind === "status") {
        setReadout(
          `तुमचा टोकन नंबर: ${r.booking.token_no}. तुमच्या आधी ${r.ahead} शेतकरी आहेत. तुमचा स्लॉट: ${r.booking.slot_time}.`,
        );
      } else {
        setReadout(
          `पेमेंट स्थिती: ${r.booking.payment_status}. वजन: ${r.booking.weight_qtl ?? "-"} क्विंटल. गुणवत्ता: ${r.booking.quality_status}.`,
        );
      }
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
          <Button asChild variant="ghost" size="sm" className="rounded-2xl">
            <Link to="/">
              <ArrowLeft className="size-4" /> मागे
            </Link>
          </Button>
        </div>

        <div className="mt-5 text-center">
          <h1 className="font-display text-3xl font-extrabold">IVR कॉल सेवा</h1>
          <p className="text-sm font-semibold text-primary">बटण फोनसाठी — Android किंवा iPhone नको</p>
          <p className="mt-2 text-xs text-muted-foreground">
            खाली प्रत्यक्ष कॉलसारखा अनुभव आहे. बुकिंग खऱ्या रांगेत जाते (स्रोत: IVR).
          </p>
        </div>

        <div className="surface-card mt-5 overflow-hidden">
          <div className="flex items-center gap-2 bg-foreground px-5 py-3 text-background">
            <Volume2 className="size-4 shrink-0" />
            <p className="min-w-0 flex-1 truncate text-xs font-bold">
              {screen === "idle" ? IVR_NUMBER : "SAHI DAAM · कॉल सुरू"}
            </p>
            {screen !== "idle" && (
              <button
                type="button"
                onClick={hangUp}
                className="flex items-center gap-1 rounded-full bg-destructive px-3 py-1 text-[11px] font-bold text-destructive-foreground"
              >
                <PhoneOff className="size-3" /> बंद
              </button>
            )}
          </div>

          <div className="space-y-4 p-5">
            {screen === "idle" && (
              <>
                <p className="text-center text-sm text-muted-foreground">
                  शेतकरी या नंबरवर फोन करतो:
                </p>
                <p className="break-all text-center font-display text-2xl font-extrabold text-primary">
                  {IVR_NUMBER}
                </p>
                <Button
                  size="lg"
                  className="h-16 w-full rounded-2xl text-lg font-bold"
                  onClick={() => setScreen("lang")}
                >
                  <PhoneCall className="size-6" /> कॉल सुरू करा (डेमो)
                </Button>
              </>
            )}

            {screen === "lang" && (
              <>
                <Says text="SAHI DAAM मध्ये आपले स्वागत आहे. भाषा निवडा." />
                {IVR_LANGUAGES.map((l) => (
                  <KeyRow
                    key={l.key}
                    k={l.key}
                    label={l.label}
                    onClick={() => {
                      setLang(l.lang);
                      setScreen("menu");
                    }}
                  />
                ))}
              </>
            )}

            {screen === "menu" && (
              <>
                <Says text="सेवा निवडा. क्रमांक दाबा." />
                {IVR_MENU.map((m) => (
                  <KeyRow
                    key={m.key}
                    k={m.key}
                    label={m[lang]}
                    onClick={() => {
                      setReadout(null);
                      setDigits("");
                      if (m.key === "1") startBooking();
                      if (m.key === "2") setScreen("status");
                      if (m.key === "3") setScreen("payment");
                      if (m.key === "4") setScreen("centres");
                      if (m.key === "5") setScreen("operator");
                    }}
                  />
                ))}
              </>
            )}

            {screen === "book" && (
              <>
                <Says text={PROMPTS[step][lang]} />
                {(step === "name" || step === "village") && (
                  <>
                    <Input
                      value={text}
                      onChange={(e) => setText(e.target.value)}
                      placeholder="बोला / टाइप करा"
                      className="h-14 rounded-2xl text-center text-lg font-bold"
                    />
                    <Button
                      size="lg"
                      disabled={busy || text.trim().length < 2}
                      className="h-14 w-full rounded-2xl font-bold"
                      onClick={() => nextStep(text.trim())}
                    >
                      पुढे
                    </Button>
                  </>
                )}

                {step === "crop" && (
                  <>
                    {CROP_OPTIONS.map((c, i) => (
                      <KeyRow key={c} k={String(i + 1)} label={c} onClick={() => nextStep(String(i + 1))} />
                    ))}
                  </>
                )}

                {step === "centre" && (
                  <>
                    {CENTRE_OPTIONS.map((c, i) => (
                      <KeyRow
                        key={c.id}
                        k={String(i + 1)}
                        label={c.name}
                        onClick={() => nextStep(String(i + 1))}
                      />
                    ))}
                  </>
                )}

                {step === "slot" && (
                  <>
                    {SLOT_OPTIONS.map((s, i) => (
                      <KeyRow key={s} k={String(i + 1)} label={s} onClick={() => nextStep(String(i + 1))} />
                    ))}
                  </>
                )}

                {(step === "mobile" || step === "quantity") && (
                  <Keypad
                    value={digits}
                    onChange={setDigits}
                    disabled={busy}
                    onSubmit={() => {
                      if (step === "mobile" && digits.length !== 10) {
                        toast.error("10 अंकी नंबर दाबा");
                        return;
                      }
                      if (step === "quantity" && Number(digits) < 1) {
                        toast.error("प्रमाण दाबा");
                        return;
                      }
                      nextStep(digits);
                    }}
                  />
                )}
              </>
            )}

            {screen === "token" && ticket && (
              <div className="rounded-3xl border-2 border-primary bg-primary-soft/50 p-5 text-center">
                <Says text={`तुमचा टोकन नंबर ${ticket.token} आहे.`} />
                <p className="mt-3 text-sm font-bold">तुमचा टोकन नंबर</p>
                <p className="font-display text-4xl font-extrabold text-primary">{ticket.token}</p>
                <p className="mt-2 text-base font-semibold">तुमचा स्लॉट: {ticket.slot}</p>
                <p className="text-base font-semibold">तुमच्या आधी {ticket.ahead} शेतकरी आहेत.</p>
                <p className="mt-3 rounded-2xl bg-card/70 p-3 text-xs text-muted-foreground">
                  {ticket.sms
                    ? "टोकन SMS द्वारे पाठवले आहे."
                    : "SMS सेवा जोडल्यावर टोकन SMS ने पाठवले जाईल."}
                </p>
                <Button
                  variant="secondary"
                  className="mt-4 h-12 w-full rounded-2xl font-bold"
                  onClick={() => setScreen("menu")}
                >
                  मुख्य मेनू
                </Button>
              </div>
            )}

            {(screen === "status" || screen === "payment") && (
              <>
                <Says
                  text={
                    screen === "status"
                      ? "तुमचा मोबाईल नंबर दाबा — टोकन व रांग सांगितली जाईल."
                      : "तुमचा मोबाईल नंबर दाबा — पेमेंट स्थिती सांगितली जाईल."
                  }
                />
                <Keypad
                  value={digits}
                  onChange={setDigits}
                  disabled={busy}
                  onSubmit={() => void runLookup(screen === "status" ? "status" : "payment")}
                />
                {readout && (
                  <p className="rounded-2xl bg-secondary p-4 text-sm font-semibold leading-relaxed">
                    🔊 {readout}
                  </p>
                )}
                <Button
                  variant="ghost"
                  className="w-full rounded-2xl font-semibold"
                  onClick={() => setScreen("menu")}
                >
                  मुख्य मेनू
                </Button>
              </>
            )}

            {screen === "centres" && (
              <>
                <Says text="खरेदी केंद्रांची माहिती." />
                {CENTRES.map((c) => (
                  <div key={c.id} className="rounded-2xl border border-border bg-card p-4">
                    <p className="font-bold leading-snug">{c.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {c.distanceKm} km · रांग {c.queue} · वेटिंग ~{c.waitMin} मिनिटे · {c.status}
                    </p>
                  </div>
                ))}
                <Button
                  variant="ghost"
                  className="w-full rounded-2xl font-semibold"
                  onClick={() => setScreen("menu")}
                >
                  मुख्य मेनू
                </Button>
              </>
            )}

            {screen === "operator" && (
              <>
                <Says text="ऑपरेटरशी जोडत आहे. कृपया थांबा." />
                <p className="break-all text-center font-display text-2xl font-extrabold text-primary">
                  {HELPLINE_NUMBER}
                </p>
                <Button asChild size="lg" className="h-14 w-full rounded-2xl font-bold">
                  <Link to="/helpline">हेल्पलाइन पहा</Link>
                </Button>
                <Button
                  variant="ghost"
                  className="w-full rounded-2xl font-semibold"
                  onClick={() => setScreen("menu")}
                >
                  मुख्य मेनू
                </Button>
              </>
            )}
          </div>
        </div>

        <p className="mt-4 text-center text-xs text-muted-foreground">
          टेलिफोनी प्रदाता जोडण्यासाठी तयार — कोणतीही API key कोडमध्ये नाही.
        </p>
      </div>
    </div>
  );
}

function Says({ text }: { text: string }) {
  return (
    <p className="flex items-start gap-2 rounded-2xl bg-secondary p-4 text-sm font-semibold leading-relaxed">
      <Volume2 className="mt-0.5 size-4 shrink-0 text-primary" />
      <span className="min-w-0">{text}</span>
    </p>
  );
}

function KeyRow({ k, label, onClick }: { k: string; label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center gap-3 rounded-2xl border border-border bg-card p-4 text-left transition-colors hover:bg-primary-soft/40"
    >
      <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-primary text-lg font-extrabold text-primary-foreground">
        {k}
      </span>
      <span className="min-w-0 flex-1 font-bold leading-snug">{label}</span>
    </button>
  );
}

function Keypad({
  value,
  onChange,
  onSubmit,
  disabled,
}: {
  value: string;
  onChange: (v: string) => void;
  onSubmit: () => void;
  disabled?: boolean;
}) {
  const press = (d: string) => onChange((value + d).slice(0, 12));
  return (
    <div className="space-y-3">
      <p className="rounded-2xl border border-input bg-background py-4 text-center font-display text-2xl font-extrabold tracking-widest">
        {value || "—"}
      </p>
      <div className="grid grid-cols-3 gap-2">
        {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((d) => (
          <KeypadKey key={d} onClick={() => press(d)}>
            {d}
          </KeypadKey>
        ))}
        <KeypadKey onClick={() => onChange(value.slice(0, -1))}>
          <Delete className="size-5" />
        </KeypadKey>
        <KeypadKey onClick={() => press("0")}>0</KeypadKey>
        <KeypadKey onClick={() => onChange("")}>C</KeypadKey>
      </div>
      <Button
        size="lg"
        disabled={disabled}
        onClick={onSubmit}
        className="h-14 w-full rounded-2xl text-base font-bold"
      >
        ठीक (#)
      </Button>
    </div>
  );
}

function KeypadKey({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "grid h-14 place-items-center rounded-2xl border border-border bg-card text-xl font-extrabold",
        "transition-colors hover:bg-primary-soft/50",
      )}
    >
      {children}
    </button>
  );
}
