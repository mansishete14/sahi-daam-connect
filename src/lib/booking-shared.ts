import { CENTRES } from "./demo-data";

export type BookingSource = "APP" | "HELPLINE" | "IVR";
export type BookingState =
  | "PENDING"
  | "CONFIRMED"
  | "ARRIVED"
  | "RECEIVED"
  | "COMPLETED"
  | "CANCELLED";
export type QualityState = "PENDING" | "PASSED" | "FAILED";
export type PaymentState = "PENDING" | "PROCESSING" | "PAID";

export type BookingRow = {
  id: string;
  token_no: string;
  farmer_name: string;
  mobile: string;
  farmer_id: string | null;
  village: string | null;
  crop: string;
  quantity: number;
  centre_id: string;
  centre_name: string;
  booking_date: string;
  slot_time: string;
  source: BookingSource;
  queue_position: number | null;
  status: BookingState;
  quality_status: QualityState;
  weight_qtl: number | null;
  payment_status: PaymentState;
  notes: string | null;
  created_at: string;
};

export const BOOKING_SOURCES: BookingSource[] = ["APP", "HELPLINE", "IVR"];
export const BOOKING_STATES: BookingState[] = [
  "PENDING",
  "CONFIRMED",
  "ARRIVED",
  "RECEIVED",
  "COMPLETED",
  "CANCELLED",
];
export const QUALITY_STATES: QualityState[] = ["PENDING", "PASSED", "FAILED"];
export const PAYMENT_STATES: PaymentState[] = ["PENDING", "PROCESSING", "PAID"];

export const SOURCE_META: Record<BookingSource, { icon: string; label: string }> = {
  APP: { icon: "📱", label: "App" },
  HELPLINE: { icon: "📞", label: "Helpline" },
  IVR: { icon: "☎️", label: "IVR" },
};

export const STATUS_LABEL: Record<BookingState, string> = {
  PENDING: "प्रलंबित / Pending",
  CONFIRMED: "निश्चित / Confirmed",
  ARRIVED: "पोहोचले / Arrived",
  RECEIVED: "माल घेतला / Received",
  COMPLETED: "पूर्ण / Completed",
  CANCELLED: "रद्द / Cancelled",
};

export const CROP_OPTIONS = ["Soybean", "Cotton", "Rice", "Wheat", "Maize", "Tur (Pulses)", "Other"];

export const SLOT_OPTIONS = [
  "9:30 AM",
  "10:00 AM",
  "10:30 AM",
  "11:30 AM",
  "12:30 PM",
  "2:30 PM",
  "4:00 PM",
];

export const CENTRE_OPTIONS = CENTRES.map((c) => ({ id: c.id, name: c.name }));

export function centreNameFor(centreId: string): string {
  return CENTRE_OPTIONS.find((c) => c.id === centreId)?.name ?? CENTRE_OPTIONS[0]!.name;
}

export function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}
