import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Brand } from "@/components/Brand";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useStore, type FarmerProfile } from "@/lib/app-store";
import { CENTRES, CROPS, DISTRICTS, STATES, VEHICLES, type CropId } from "@/lib/demo-data";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/register")({
  head: () => ({
    meta: [
      { title: "New Farmer Registration — SAHI DAAM" },
      {
        name: "description",
        content:
          "Register as a farmer on SAHI DAAM with your village, crops, land area and preferred procurement centre.",
      },
      { property: "og:title", content: "New Farmer Registration — SAHI DAAM" },
      {
        property: "og:description",
        content: "Simple farmer registration for smart procurement slot booking.",
      },
    ],
  }),
  component: RegisterPage,
});

function RegisterPage() {
  const { register } = useStore();
  const { lang } = useI18n();
  const navigate = useNavigate();

  const [form, setForm] = useState<FarmerProfile>({
    name: "",
    mobile: "",
    village: "",
    district: "Nagpur",
    state: "Maharashtra",
    crops: ["soybean"],
    landArea: "",
    centreId: "c-a",
    vehicle: "Tractor Trolley",
  });

  const set = <K extends keyof FarmerProfile>(k: K, v: FarmerProfile[K]) =>
    setForm((f) => ({ ...f, [k]: v }));

  const toggleCrop = (id: CropId) =>
    setForm((f) => ({
      ...f,
      crops: f.crops.includes(id) ? f.crops.filter((c) => c !== id) : [...f.crops, id],
    }));

  const submit = () => {
    if (!form.name.trim() || form.mobile.replace(/\D/g, "").length !== 10) {
      toast.error("Farmer name and a valid 10-digit mobile number are required");
      return;
    }
    if (form.crops.length === 0) {
      toast.error("Select at least one crop");
      return;
    }
    register(form);
    toast.success("Registration complete — welcome to SAHI DAAM");
    navigate({ to: "/app" });
  };

  return (
    <div className="mx-auto w-full max-w-md px-5 pb-16 pt-6">
      <div className="flex items-center gap-3">
        <Link
          to="/"
          className="grid size-10 shrink-0 place-items-center rounded-2xl border border-border bg-card"
          aria-label="Back"
        >
          <ArrowLeft className="size-5" />
        </Link>
        <Brand size="sm" />
      </div>

      <h1 className="mt-6 font-display text-3xl font-extrabold">नवीन शेतकरी नोंदणी</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        फक्त एकदा माहिती भरा — पुढच्या वेळी थेट OTP ने लॉगिन.
      </p>

      <div className="surface-card mt-6 space-y-5 p-5">
        <Field label="Farmer Name / शेतकऱ्याचे नाव">
          <Input
            value={form.name}
            onChange={(e) => set("name", e.target.value)}
            placeholder="Ramesh Patil"
            className="h-13 rounded-2xl text-base"
          />
        </Field>

        <Field label="Mobile Number / मोबाईल नंबर">
          <Input
            value={form.mobile}
            inputMode="numeric"
            onChange={(e) => set("mobile", e.target.value)}
            placeholder="98220 41007"
            className="h-13 rounded-2xl text-base"
          />
        </Field>

        <Field label="Village / गाव">
          <Input
            value={form.village}
            onChange={(e) => set("village", e.target.value)}
            placeholder="Kalmeshwar"
            className="h-13 rounded-2xl text-base"
          />
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field label="District">
            <Select value={form.district} onValueChange={(v) => set("district", v)}>
              <SelectTrigger className="h-13 rounded-2xl">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {DISTRICTS.map((d) => (
                  <SelectItem key={d} value={d}>
                    {d}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field label="State">
            <Select value={form.state} onValueChange={(v) => set("state", v)}>
              <SelectTrigger className="h-13 rounded-2xl">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {STATES.map((s) => (
                  <SelectItem key={s} value={s}>
                    {s}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
        </div>

        <Field label="Crops / पिके (एकापेक्षा जास्त निवडू शकता)">
          <div className="grid grid-cols-2 gap-2">
            {CROPS.map((c) => {
              const active = form.crops.includes(c.id);
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => toggleCrop(c.id)}
                  className={cn(
                    "flex items-center gap-2 rounded-2xl border px-3 py-3 text-left text-sm font-semibold transition-colors",
                    active
                      ? "border-primary bg-primary-soft text-primary"
                      : "border-border bg-card text-foreground",
                  )}
                >
                  <span className="text-lg" aria-hidden>
                    {c.emoji}
                  </span>
                  <span className="min-w-0 flex-1 truncate">{c[lang]}</span>
                  {active && <Check className="size-4 shrink-0" />}
                </button>
              );
            })}
          </div>
        </Field>

        <Field label="Land Area / जमीन क्षेत्र">
          <Input
            value={form.landArea}
            onChange={(e) => set("landArea", e.target.value)}
            placeholder="4.5 acres"
            className="h-13 rounded-2xl text-base"
          />
        </Field>

        <Field label="Preferred Procurement Centre">
          <Select value={form.centreId} onValueChange={(v) => set("centreId", v)}>
            <SelectTrigger className="h-13 rounded-2xl">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {CENTRES.map((c) => (
                <SelectItem key={c.id} value={c.id}>
                  {c.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>

        <Field label="Vehicle Type / वाहन">
          <Select value={form.vehicle} onValueChange={(v) => set("vehicle", v)}>
            <SelectTrigger className="h-13 rounded-2xl">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {VEHICLES.map((v) => (
                <SelectItem key={v.id} value={v.label}>
                  {v.label} · {v.capacity}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>

        <Button size="lg" className="h-14 w-full rounded-2xl text-base font-bold" onClick={submit}>
          नोंदणी पूर्ण करा <ArrowRight className="size-5" />
        </Button>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <Label className="text-sm font-bold">{label}</Label>
      {children}
    </div>
  );
}
