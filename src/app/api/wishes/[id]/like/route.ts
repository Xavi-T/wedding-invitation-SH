import { NextResponse } from "next/server";
import { likeFallbackWish } from "@/lib/fallbackStore";
import { getSupabaseServerClient } from "@/lib/supabase";

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    if (!id || id.length > 80) {
      return NextResponse.json({ error: "Invalid wish id" }, { status: 400 });
    }

    const supabase = getSupabaseServerClient();
    if (!supabase) {
      const updated = likeFallbackWish(id);
      if (!updated) {
        return NextResponse.json({ error: "Wish not found" }, { status: 404 });
      }
      return NextResponse.json({ likes_count: updated.likes_count });
    }

    const { data, error } = await supabase.rpc("increment_wish_like", {
      target_wish_id: id,
    });

    if (error) {
      console.error("[Supabase Like Error]", error.message);
      return NextResponse.json({ error: "Không thể thả tim lúc này" }, { status: 500 });
    }

    return NextResponse.json({ likes_count: typeof data === "number" ? data : null });
  } catch (error) {
    console.error("[Wish Like API Error]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
