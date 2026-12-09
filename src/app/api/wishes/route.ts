import { NextResponse } from "next/server";
import { z } from "zod";
import { addFallbackWish, listFallbackWishes } from "@/lib/fallbackStore";
import { getSupabaseServerClient } from "@/lib/supabase";

const wishSchema = z.object({
  senderName: z.string().trim().min(2, "Vui lòng nhập tên của bạn").max(80),
  side: z.enum(["groom", "bride", "both"]).default("both"),
  message: z
    .string()
    .trim()
    .min(4, "Lời chúc cần tối thiểu 4 ký tự nhé")
    .max(500, "Lời chúc tối đa 500 ký tự"),
  website: z.string().optional().default(""), // Honeypot chống spam
});

const recentWishSubmissions = new Map<string, number>();

export async function GET() {
  try {
    const supabase = getSupabaseServerClient();
    if (!supabase) {
      return NextResponse.json({
        wishes: listFallbackWishes(),
        source: "fallback",
      });
    }

    const { data, error } = await supabase
      .from("wishes")
      .select("id, sender_name, side, message, likes_count, created_at")
      .order("created_at", { ascending: false })
      .limit(120);

    if (error) {
      console.error("[Supabase Wishes Fetch Error]", error.message);
      return NextResponse.json({
        wishes: listFallbackWishes(),
        source: "fallback",
      });
    }

    return NextResponse.json({
      wishes: data ?? [],
      source: "supabase",
    });
  } catch (error) {
    console.error("[Wishes GET Error]", error);
    return NextResponse.json({
      wishes: listFallbackWishes(),
      source: "fallback",
    });
  }
}

export async function POST(request: Request) {
  try {
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    const lastTime = recentWishSubmissions.get(ip) ?? 0;
    if (Date.now() - lastTime < 4000) {
      return NextResponse.json(
        { error: "Vui lòng chờ vài giây trước khi gửi thêm lời chúc nhé." },
        { status: 429 }
      );
    }

    const body = await request.json();
    const parsed = wishSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ||
            "Nội dung lời chúc chưa hợp lệ, vui lòng kiểm tra lại.",
        },
        { status: 400 }
      );
    }

    const { senderName, side, message, website } = parsed.data;
    if (website && website.trim().length > 0) {
      return NextResponse.json({ ok: true });
    }

    recentWishSubmissions.set(ip, Date.now());

    const supabase = getSupabaseServerClient();
    if (!supabase) {
      const created = addFallbackWish({
        sender_name: senderName,
        side,
        message,
      });
      return NextResponse.json({ wish: created, source: "fallback" }, { status: 201 });
    }

    const { data, error } = await supabase
      .from("wishes")
      .insert({
        sender_name: senderName,
        side,
        message,
      })
      .select("id, sender_name, side, message, likes_count, created_at")
      .single();

    if (error || !data) {
      console.error("[Supabase Wish Insert Error]", error?.message);
      return NextResponse.json(
        { error: "Chưa thể lưu lời chúc lên máy chủ. Vui lòng thử lại nhé." },
        { status: 500 }
      );
    }

    return NextResponse.json({ wish: data, source: "supabase" }, { status: 201 });
  } catch (error) {
    console.error("[Wishes POST Error]", error);
    return NextResponse.json(
      { error: "Có lỗi xảy ra khi gửi lời chúc. Vui lòng thử lại." },
      { status: 500 }
    );
  }
}
