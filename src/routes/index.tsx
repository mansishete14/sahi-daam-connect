import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowRight,
  BarChart3,
  Building2,
  IndianRupee,
  Phone,
  ShieldCheck,
  Sprout,
  Timer,
  UserPlus,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Brand } from "@/components/Brand";
import { LanguageSelector } from "@/components/LanguageSelector";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useStore } from "@/lib/app-store";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "SAHI DAAM — Har Fasal, Sahi Daam | Smart Procurement for Farmers" },
      {
        name: "description",
        content:
          "Book procurement slots, track the live queue, see crop prices and follow your payment — SAHI DAAM brings transparency to agricultural procurement.",
      },
      { property: "og:title", content: "SAHI DAAM — Har Fasal, Sahi Daam" },
      {
        property: "og:description",
        content:
          "AI-powered smart agricultural procurement: slots, live queue, crop prices and payment tracking for Indian farmers.",
      },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const { t } = useI18n();
  const { login } = useStore();
  const navigate = useNavigate();
  const [mobile, setMobile] = useState("9822041007");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState<"mobile" | "otp">("mobile");

  const sendOtp = () => {
    if (mobile.replace(/\D/g, "").length !== 10) {
      toast.error("Please enter a valid 10-digit mobile number");
      return;
    }
    setStep("otp");
    toast.success("Demo OTP sent — use 1234");
  };

  const verify = () => {
    if (otp.length < 4) {
      toast.error("Enter the 4-digit OTP (1234)");
      return;
    }
    login(mobile);
    navigate({ to: "/app" });
  };

  return (
    <div className="field-grain min-h-screen bg-background">
      <div className="mx-auto w-full max-w-md px-5 pb-16 pt-8">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
          <Brand size="sm" />
        </div>

        <div className="mt-6">
          <LanguageSelector className="w-full justify-between" />
        </div>

        <div className="mt-8 text-center">
          <div className="mx-auto grid size-20 place-items-center rounded-4xl bg-primary text-primary-foreground shadow-lift">
            <Sprout className="size-10" />
          </div>
          <h1 className="mt-5 font-display text-4xl font-extrabold tracking-tight text-foreground">
            SAHI DAAM
          </h1>
          <p className="mt-1 text-base font-semibold text-primary">Har Fasal, Sahi Daam</p>
          <p className="mx-auto mt-3 max-w-xs text-sm text-muted-foreground">
            कधी जायचं, कुठे जायचं, भाव किती आणि पैसे कधी — सगळं एका ठिकाणी.
          </p>
        </div>

        <div className="surface-card mt-7 p-5">
          {step === "mobile" ? (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="mobile" className="text-sm font-bold">
                  {t("auth.mobile")}
                </Label>
                <div className="flex items-center gap-2 rounded-2xl border border-input bg-background px-3">
                  <Phone className="size-5 shrink-0 text-muted-foreground" />
                  <Input
                    id="mobile"
                    inputMode="numeric"
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    placeholder="98220 41007"
                    className="h-14 border-0 bg-transparent px-0 text-lg font-semibold shadow-none focus-visible:ring-0"
                  />
                </div>
              </div>
              <Button size="lg" className="h-14 w-full rounded-2xl text-base font-bold" onClick={sendOtp}>
                {t("auth.sendOtp")} <ArrowRight className="size-5" />
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="otp" className="text-sm font-bold">
                  {t("auth.otp")}
                </Label>
                <Input
                  id="otp"
                  inputMode="numeric"
                  maxLength={4}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  placeholder="1234"
                  className="h-16 rounded-2xl text-center text-3xl font-extrabold tracking-[0.5em]"
                />
              </div>
              <Button size="lg" className="h-14 w-full rounded-2xl text-base font-bold" onClick={verify}>
                {t("auth.verify")} <ArrowRight className="size-5" />
              </Button>
              <Button
                variant="ghost"
                className="w-full rounded-2xl"
                onClick={() => setStep("mobile")}
              >
                {t("common.back")}
              </Button>
            </div>
          )}

          <div className="my-5 flex items-center gap-3">
            <span className="h-px flex-1 bg-border" />
            <span className="text-xs font-semibold text-muted-foreground">OR</span>
            <span className="h-px flex-1 bg-border" />
          </div>

          <Button
            asChild
            variant="outline"
            size="lg"
            className="h-14 w-full rounded-2xl border-primary/30 bg-primary-soft/40 text-base font-bold text-primary hover:bg-primary-soft"
          >
            <Link to="/register">
              <UserPlus className="size-5" /> {t("auth.newFarmer")}
            </Link>
          </Button>

          <p className="mt-4 flex items-start gap-2 text-xs text-muted-foreground">
            <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" />
            {t("auth.demoHint")}
          </p>
        </div>

        <div className="mt-7 grid grid-cols-3 gap-3">
          {[
            { icon: Timer, label: "कमी वेटिंग" },
            { icon: IndianRupee, label: "पारदर्शक भाव" },
            { icon: ShieldCheck, label: "पेमेंट ट्रॅकिंग" },
          ].map((f) => (
            <div key={f.label} className="surface-card p-3 text-center">
              <f.icon className="mx-auto size-6 text-primary" />
              <p className="mt-2 text-xs font-semibold leading-tight text-foreground">{f.label}</p>
            </div>
          ))}
        </div>

        <div className="mt-7 space-y-3">
          <Button
            asChild
            size="lg"
            className="h-16 w-full rounded-2xl bg-warning text-base font-bold text-warning-foreground hover:bg-warning/90"
          >
            <Link to="/helpline">
              <Phone className="size-6" /> 📞 शेतकरी हेल्पलाइन / Farmer Helpline
            </Link>
          </Button>
          <Button
            asChild
            variant="outline"
            size="lg"
            className="h-14 w-full rounded-2xl text-base font-bold"
          >
            <Link to="/ivr">☎️ बटण फोन? IVR कॉल सेवा</Link>
          </Button>
          <p className="text-center text-xs text-muted-foreground">
            स्मार्टफोन नसला तरी बुकिंग होते — टोकन एकाच रांगेत.
          </p>
        </div>

        <div className="mt-8">
          <p className="text-center text-xs font-bold uppercase tracking-wide text-muted-foreground">
            Staff &amp; dashboards
          </p>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <Button asChild variant="secondary" className="h-12 rounded-2xl font-semibold">
              <Link to="/portal">
                <ShieldCheck className="size-4" /> Admin Portal
              </Link>
            </Button>
            <Button asChild variant="secondary" className="h-12 rounded-2xl font-semibold">
              <Link to="/admin">
                <Building2 className="size-4" /> Centre Admin
              </Link>
            </Button>
            <Button asChild variant="secondary" className="h-12 rounded-2xl font-semibold">
              <Link to="/gov">
                <BarChart3 className="size-4" /> District
              </Link>
            </Button>
            <Button asChild variant="secondary" className="h-12 rounded-2xl font-semibold">
              <Link to="/auth">
                <ShieldCheck className="size-4" /> Staff Login
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
