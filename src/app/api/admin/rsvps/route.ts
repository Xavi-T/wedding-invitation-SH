import { NextResponse } from "next/server";
import { listFallbackRsvps } from "@/lib/fallbackStore";
import {
  getSupabaseAdminClient,
  isSupabaseConfigured,
  type RsvpRecord,
} from "@/lib/supabase";

interface RsvpSummary {
  totalResponses: number;
  attendingResponses: number;
  attendingGuests: number;
  maybeResponses: number;
  maybeGuests: number;
  declinedResponses: number;
  bySide: {
    groomGuests: number;
    brideGuests: number;
    bothGuests: number;
  };
  byDay: {
    sat16Guests: number;
    sun17Guests: number;
    bothDaysGuests: number;
  };
}

function summarizeRsvps(records: RsvpRecord[]): RsvpSummary {
  const summary: RsvpSummary = {
    totalResponses: records.length,
    attendingResponses: 0,
    attendingGuests: 0,
    maybeResponses: 0,
    maybeGuests: 0,
    declinedResponses: 0,
    bySide: { groomGuests: 0, brideGuests: 0, bothGuests: 0 },
    byDay: { sat16Guests: 0, sun17Guests: 0, bothDaysGuests: 0 },
  };

  for (const r of records) {
    const count = Math.max(0, Number(r.guest_count) || 0);
    if (r.attendance === "attending") {
      summary.attendingResponses += 1;
      summary.attendingGuests += count;

      if (r.side === "groom") summary.bySide.groomGuests += count;
      else if (r.side === "bride") summary.bySide.brideGuests += count;
      else summary.bySide.bothGuests += count;

      const slotLower = (r.event_slot || "").toLowerCase();
      if (slotLower.includes("cả 2 ngày") || slotLower.includes("both")) {
        summary.byDay.bothDaysGuests += count;
        summary.byDay.sat16Guests += count;
        summary.byDay.sun17Guests += count;
      } else if (slotLower.includes("16/01") || slotLower.includes("sat")) {
        summary.byDay.sat16Guests += count;
      } else {
        summary.byDay.sun17Guests += count;
      }
    } else if (r.attendance === "maybe") {
      summary.maybeResponses += 1;
      summary.maybeGuests += count;
    } else {
      summary.declinedResponses += 1;
    }
  }

  return summary;
}

export async function GET(request: Request) {
  const expectedPin = process.env.INVITE_ADMIN_PIN?.trim();
  if (expectedPin) {
    const providedPin = (request.headers.get("x-admin-pin") || "").trim();
    if (providedPin !== expectedPin) {
      return NextResponse.json(
        { error: "Chưa xác thực mã PIN quản trị." },
        { status: 401 }
      );
    }
  }

  const adminClient = getSupabaseAdminClient();
  if (adminClient) {
    const { data, error } = await adminClient
      .from("rsvps")
      .select("id, guest_name, side, event_slot, attendance, guest_count, note, created_at")
      .order("created_at", { ascending: false })
      .limit(500);

    if (error) {
      console.error("[Admin RSVP Fetch Error]", error.message);
      return NextResponse.json(
        { error: "Không thể đọc bảng rsvps từ Supabase." },
        { status: 500 }
      );
    }

    const records = (data ?? []) as RsvpRecord[];
    return NextResponse.json({
      source: "supabase",
      needsServiceKey: false,
      summary: summarizeRsvps(records),
      rsvps: records,
    });
  }

  const fallback = listFallbackRsvps();
  return NextResponse.json({
    source: isSupabaseConfigured() ? "supabase-locked" : "fallback",
    needsServiceKey: isSupabaseConfigured(),
    summary: summarizeRsvps(fallback),
    rsvps: fallback,
  });
}
