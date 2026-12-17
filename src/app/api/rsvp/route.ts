import { NextResponse } from "next/server";
import { z } from "zod";
import { formatEventSlotLabel } from "@/config/wedding";
import { addFallbackRsvp } from "@/lib/fallbackStore";
import { sendRsvpNotificationEmail } from "@/lib/mailer";
import { getSupabaseServerClient } from "@/lib/supabase";

const rsvpSchema = z.object({
  guestName: z.string().trim().min(2, "Vui lòng nhập họ tên của bạn").max(100),
  side: z.enum(["groom", "bride", "both"]),
  eventSlot: z.string().trim().min(1).max(120),
  attendance: z.enum(["attending", "declined", "maybe"]),
  guestCount: z.number().int().min(0).max(20),
  note: z.string().trim().max(500).optional().default(""),
  website: z.string().optional().default(""), // Honeypot chống spam
});

const sideLabels: Record<"groom" | "bride" | "both", string> = {
  groom: "Khách Nhà Trai (Văn Sơn)",
  bride: "Khách Nhà Gái (Lan Hương)",
  both: "Bạn chung cả hai bên",
};

const attendanceLabels: Record<"attending" | "declined" | "maybe", string> = {
  attending: "Chắc chắn sẽ tham dự",
  declined: "Rất tiếc không thể tham dự",
  maybe: "Chưa chắc chắn, sẽ báo lại sau",
};

const recentSubmissions = new Map<string, number>();

export async function POST(request: Request) {
  try {
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    const lastTime = recentSubmissions.get(ip) ?? 0;
    if (Date.now() - lastTime < 5000) {
      return NextResponse.json(
        { error: "Bạn thao tác hơi nhanh, vui lòng đợi vài giây rồi thử lại nhé." },
        { status: 429 }
      );
    }

    const body = await request.json();
    const parsed = rsvpSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ||
            "Thông tin xác nhận chưa hợp lệ, vui lòng kiểm tra lại.",
        },
        { status: 400 }
      );
    }

    const data = parsed.data;

    // Honeypot: âm thầm trả về OK nếu bot điền trường ẩn
    if (data.website && data.website.trim().length > 0) {
      return NextResponse.json({ ok: true });
    }

    recentSubmissions.set(ip, Date.now());

    const slotLabel = formatEventSlotLabel(data.eventSlot);

    const normalizedGuestCount =
      data.attendance === "declined" ? 0 : Math.max(1, data.guestCount);

    let savedToDb = false;
    const supabase = getSupabaseServerClient();
    if (supabase) {
      const { error: dbError } = await supabase.from("rsvps").insert({
        guest_name: data.guestName,
        side: data.side,
        event_slot: slotLabel,
        attendance: data.attendance,
        guest_count: normalizedGuestCount,
        note: data.note,
      });

      if (dbError) {
        console.error("[Supabase RSVP Insert Error]", dbError.message);
      } else {
        savedToDb = true;
      }
    } else {
      addFallbackRsvp({
        guest_name: data.guestName,
        side: data.side,
        event_slot: slotLabel,
        attendance: data.attendance,
        guest_count: normalizedGuestCount,
        note: data.note,
      });
    }

    const submittedAt = new Intl.DateTimeFormat("vi-VN", {
      dateStyle: "short",
      timeStyle: "short",
      timeZone: "Asia/Ho_Chi_Minh",
    }).format(new Date());

    const emailResult = await sendRsvpNotificationEmail({
      guestName: data.guestName,
      sideLabel: sideLabels[data.side],
      slotLabel,
      attendanceLabel: attendanceLabels[data.attendance],
      attendanceStatus: data.attendance,
      guestCount: normalizedGuestCount,
      note: data.note,
      submittedAt,
    });

    return NextResponse.json({
      ok: true,
      savedToDb,
      emailSent: emailResult.sent,
      previewMode: emailResult.previewMode ?? false,
    });
  } catch (error) {
    console.error("[RSVP API Error]", error);
    return NextResponse.json(
      { error: "Có lỗi xảy ra khi gửi xác nhận. Vui lòng thử lại sau." },
      { status: 500 }
    );
  }
}
