import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  BOOKING_SOURCES,
  CENTRE_OPTIONS,
  CROP_OPTIONS,
  SLOT_OPTIONS,
  SOURCE_META,
  todayISO,
  type BookingSource,
} from "@/lib/booking-shared";
import { cn } from "@/lib/utils";

export type BookingFormValues = {
  farmerName: string;
  mobile: string;
  farmerId: string;
  village: string;
  crop: string;
  quantity: string;
  centreId: string;
  bookingDate: string;
  slotTime: string;
  source: BookingSource;
};

export function emptyBookingValues(source: BookingSource = "HELPLINE"): BookingFormValues {
  return {
    farmerName: "",
    mobile: "",
    farmerId: "",
    village: "",
    crop: CROP_OPTIONS[0]!,
    quantity: "15",
    centreId: CENTRE_OPTIONS[0]!.id,
    bookingDate: todayISO(),
    slotTime: SLOT_OPTIONS[2]!,
    source,
  };
}

export function BookingForm({
  defaultSource = "HELPLINE",
  allowSourceChange = false,
  submitting,
  submitLabel,
  onSubmit,
}: {
  defaultSource?: BookingSource;
  allowSourceChange?: boolean;
  submitting?: boolean;
  submitLabel: string;
  onSubmit: (values: BookingFormValues) => void;
}) {
  const [v, setV] = useState<BookingFormValues>(() => emptyBookingValues(defaultSource));
  const set = (patch: Partial<BookingFormValues>) => setV((prev) => ({ ...prev, ...patch }));

  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit(v);
      }}
    >
      <Field label="शेतकऱ्याचे नाव / Farmer name">
        <Input
          required
          value={v.farmerName}
          onChange={(e) => set({ farmerName: e.target.value })}
          className="h-12 rounded-2xl text-base"
          placeholder="रमेश पाटील"
        />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="मोबाईल नंबर / Mobile">
          <Input
            required
            inputMode="numeric"
            value={v.mobile}
            onChange={(e) => set({ mobile: e.target.value })}
            className="h-12 rounded-2xl text-base"
            placeholder="9822041007"
          />
        </Field>
        <Field label="शेतकरी आयडी / Farmer ID">
          <Input
            value={v.farmerId}
            onChange={(e) => set({ farmerId: e.target.value })}
            className="h-12 rounded-2xl text-base"
            placeholder="MH-NGP-1001"
          />
        </Field>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="गाव / Village">
          <Input
            value={v.village}
            onChange={(e) => set({ village: e.target.value })}
            className="h-12 rounded-2xl text-base"
            placeholder="कळमेश्वर"
          />
        </Field>
        <Field label="प्रमाण (क्विंटल) / Quantity">
          <Input
            required
            inputMode="decimal"
            value={v.quantity}
            onChange={(e) => set({ quantity: e.target.value })}
            className="h-12 rounded-2xl text-base"
          />
        </Field>
      </div>

      <Field label="पीक / Crop">
        <div className="flex flex-wrap gap-2">
          {CROP_OPTIONS.map((c) => (
            <Chip key={c} active={v.crop === c} onClick={() => set({ crop: c })}>
              {c}
            </Chip>
          ))}
        </div>
      </Field>

      <Field label="खरेदी केंद्र / Procurement centre">
        <select
          value={v.centreId}
          onChange={(e) => set({ centreId: e.target.value })}
          className="h-12 w-full rounded-2xl border border-input bg-background px-3 text-base font-semibold"
        >
          {CENTRE_OPTIONS.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="तारीख / Date">
          <Input
            type="date"
            required
            value={v.bookingDate}
            onChange={(e) => set({ bookingDate: e.target.value })}
            className="h-12 rounded-2xl text-base"
          />
        </Field>
        <Field label="वेळ / Time slot">
          <select
            value={v.slotTime}
            onChange={(e) => set({ slotTime: e.target.value })}
            className="h-12 w-full rounded-2xl border border-input bg-background px-3 text-base font-semibold"
          >
            {SLOT_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </Field>
      </div>

      {allowSourceChange && (
        <Field label="बुकिंग स्रोत / Booking source">
          <div className="flex flex-wrap gap-2">
            {BOOKING_SOURCES.map((s) => (
              <Chip key={s} active={v.source === s} onClick={() => set({ source: s })}>
                {SOURCE_META[s].icon} {s}
              </Chip>
            ))}
          </div>
        </Field>
      )}

      <Button
        type="submit"
        size="lg"
        disabled={submitting}
        className="h-14 w-full rounded-2xl text-base font-bold"
      >
        {submitting ? "थांबा..." : submitLabel}
      </Button>
    </form>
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

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "rounded-2xl border px-4 py-2.5 text-sm font-bold transition-colors",
        active ? "border-primary bg-primary-soft text-primary" : "border-border bg-card",
      )}
    >
      {children}
    </button>
  );
}
