import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { centreNameFor, todayISO, type BookingRow } from "./booking-shared";

/**
 * Central booking service. Every channel — APP, HELPLINE and IVR — writes into
 * the SAME `bookings` table, so there is exactly one token series and one
 * queue per centre/date.
 */

const sourceSchema = z.enum(["APP", "HELPLINE", "IVR"]);

const createSchema = z.object({
  farmerName: z.string().trim().min(2).max(80),
  mobile: z
    .string()
    .trim()
    .transform((v) => v.replace(/\D/g, ""))
    .refine((v) => v.length === 10, "Mobile must be 10 digits"),
  farmerId: z.string().trim().max(40).optional().nullable(),
  village: z.string().trim().max(60).optional().nullable(),
  crop: z.string().trim().min(2).max(40),
  quantity: z.coerce.number().min(0.5).max(500),
  centreId: z.string().trim().min(1).max(20),
  bookingDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
  slotTime: z.string().trim().min(3).max(20),
  source: sourceSchema,
});

/** Placeholder SMS dispatch — integration-ready, no credentials in code. */
async function sendTokenSms(mobile: string, text: string) {
  const key = process.env["SMS_PROVIDER_API_KEY"];
  const url = process.env["SMS_PROVIDER_URL"];
  if (!key || !url) {
    console.info(`[SMS skipped — provider not configured] to ${mobile}: ${text}`);
    return { sent: false as const };
  }
  try {
    await fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${key}` },
      body: JSON.stringify({ to: mobile, message: text }),
    });
    return { sent: true as const };
  } catch (error) {
    console.error("SMS dispatch failed", error);
    return { sent: false as const };
  }
}

/** Public: used by the farmer app, the helpline desk and the IVR flow. */
export const createBooking = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => createSchema.parse(data))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const bookingDate = data.bookingDate ?? todayISO();
    const centreName = centreNameFor(data.centreId);

    const { data: row, error } = await supabaseAdmin
      .from("bookings")
      .insert({
        farmer_name: data.farmerName,
        mobile: data.mobile,
        farmer_id: data.farmerId ?? null,
        village: data.village ?? null,
        crop: data.crop,
        quantity: data.quantity,
        centre_id: data.centreId,
        centre_name: centreName,
        booking_date: bookingDate,
        slot_time: data.slotTime,
        source: data.source,
      })
      .select("token_no, queue_position, slot_time, booking_date, centre_name")
      .single();

    if (error) throw new Error(error.message);

    const { count } = await supabaseAdmin
      .from("bookings")
      .select("id", { count: "exact", head: true })
      .eq("centre_id", data.centreId)
      .eq("booking_date", bookingDate)
      .in("status", ["PENDING", "CONFIRMED", "ARRIVED"])
      .lt("queue_position", row.queue_position ?? 0);

    const ahead = count ?? 0;
    const message = `SAHI DAAM: टोकन ${row.token_no}, ${centreName}, ${row.booking_date} ${row.slot_time}. तुमच्या आधी ${ahead} शेतकरी.`;
    const sms = data.source === "IVR" ? await sendTokenSms(data.mobile, message) : { sent: false };

    return {
      tokenNo: row.token_no,
      queuePosition: row.queue_position,
      ahead,
      slotTime: row.slot_time,
      bookingDate: row.booking_date,
      centreName,
      smsSent: sms.sent,
    };
  });

/** Public: token / queue / payment lookup by token number or mobile. */
export const lookupBooking = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) =>
    z.object({ query: z.string().trim().min(3).max(30) }).parse(data),
  )
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const digits = data.query.replace(/\D/g, "");
    const isMobile = digits.length === 10;

    let q = supabaseAdmin
      .from("bookings")
      .select(
        "token_no, farmer_name, village, crop, quantity, centre_name, booking_date, slot_time, queue_position, status, quality_status, weight_qtl, payment_status, centre_id, source",
      )
      .order("created_at", { ascending: false })
      .limit(1);

    q = isMobile ? q.eq("mobile", digits) : q.ilike("token_no", data.query.toUpperCase());

    const { data: rows, error } = await q;
    if (error) throw new Error(error.message);
    const row = rows?.[0];
    if (!row) return { found: false as const };

    const { count } = await supabaseAdmin
      .from("bookings")
      .select("id", { count: "exact", head: true })
      .eq("centre_id", row.centre_id)
      .eq("booking_date", row.booking_date)
      .in("status", ["PENDING", "CONFIRMED", "ARRIVED"])
      .lt("queue_position", row.queue_position ?? 0);

    return { found: true as const, booking: row, ahead: count ?? 0 };
  });

/** Staff only: full unified booking list (APP + HELPLINE + IVR). */
export const listBookings = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("bookings")
      .select("*")
      .order("booking_date", { ascending: false })
      .order("queue_position", { ascending: true })
      .limit(1000);
    if (error) throw new Error(error.message);
    return (data ?? []) as unknown as BookingRow[];
  });

/** Staff only: who am I (role + email). */
export const getStaffProfile = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data } = await context.supabase
      .from("staff_roles")
      .select("role")
      .eq("user_id", context.userId);
    return {
      userId: context.userId,
      email: (context.claims as { email?: string } | null)?.email ?? "",
      roles: (data ?? []).map((r) => r.role as string),
    };
  });

const updateSchema = z.object({
  id: z.string().uuid(),
  patch: z
    .object({
      status: z
        .enum(["PENDING", "CONFIRMED", "ARRIVED", "RECEIVED", "COMPLETED", "CANCELLED"])
        .optional(),
      quality_status: z.enum(["PENDING", "PASSED", "FAILED"]).optional(),
      payment_status: z.enum(["PENDING", "PROCESSING", "PAID"]).optional(),
      weight_qtl: z.coerce.number().min(0).max(500).nullable().optional(),
      queue_position: z.coerce.number().int().min(1).max(9999).optional(),
      slot_time: z.string().trim().min(3).max(20).optional(),
      booking_date: z
        .string()
        .regex(/^\d{4}-\d{2}-\d{2}$/)
        .optional(),
      centre_id: z.string().trim().min(1).max(20).optional(),
      notes: z.string().trim().max(300).nullable().optional(),
    })
    .refine((p) => Object.keys(p).length > 0, "Nothing to update"),
});

/** Staff only: queue + procurement + payment management. */
export const updateBooking = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => updateSchema.parse(data))
  .handler(async ({ data, context }) => {
    const patch: Record<string, unknown> = { ...data.patch };
    if (typeof patch["centre_id"] === "string") {
      patch["centre_name"] = centreNameFor(patch["centre_id"] as string);
    }
    const { data: row, error } = await context.supabase
      .from("bookings")
      .update(patch as never)
      .eq("id", data.id)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return row as unknown as BookingRow;
  });

/** Staff only: create a booking on a farmer's behalf, with explicit source. */
export const createBookingAsStaff = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => createSchema.parse(data))
  .handler(async ({ data, context }) => {
    const { data: row, error } = await context.supabase
      .from("bookings")
      .insert({
        farmer_name: data.farmerName,
        mobile: data.mobile,
        farmer_id: data.farmerId ?? null,
        village: data.village ?? null,
        crop: data.crop,
        quantity: data.quantity,
        centre_id: data.centreId,
        centre_name: centreNameFor(data.centreId),
        booking_date: data.bookingDate ?? todayISO(),
        slot_time: data.slotTime,
        source: data.source,
      })
      .select("token_no, queue_position, slot_time, booking_date, centre_name")
      .single();
    if (error) throw new Error(error.message);
    return {
      tokenNo: row.token_no,
      queuePosition: row.queue_position,
      slotTime: row.slot_time,
      bookingDate: row.booking_date,
      centreName: row.centre_name,
    };
  });
