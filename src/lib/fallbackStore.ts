import type { RsvpRecord, RsvpRecordInput, WishRecord } from "./supabase";

/**
 * Bộ nhớ tạm chỉ dùng khi chưa cấu hình Supabase trong .env.local,
 * giúp trải nghiệm xem trước & kiểm thử cục bộ hoạt động đầy đủ ngay lập tức.
 */
const seedWishes: WishRecord[] = [
  {
    id: "seed-1",
    sender_name: "Minh Anh",
    side: "bride",
    message:
      "Chúc Lan Hương & Văn Sơn trăm năm hạnh phúc, luôn yêu thương và nâng niu nhau trên từng chặng đường mới nhé!",
    likes_count: 12,
    created_at: "2026-12-08T10:30:00.000Z",
  },
  {
    id: "seed-2",
    sender_name: "Quốc Bảo & Gia Đình",
    side: "groom",
    message:
      "Chúc mừng đôi uyên ương đẹp nhất đầu xuân 2027! Hẹn gặp hai bạn tại tiệc cưới thật ấm cúng và rộn ràng tiếng cười.",
    likes_count: 9,
    created_at: "2026-12-08T14:15:00.000Z",
  },
  {
    id: "seed-3",
    sender_name: "Hội Bạn Thân Đại Học",
    side: "both",
    message:
      "Cuối cùng cũng chờ được ngày Văn Sơn rước Lan Hương về dinh! Chúc hai vợ chồng mãi giữ trọn ngọt ngào như thuở ban đầu.",
    likes_count: 15,
    created_at: "2026-12-09T02:00:00.000Z",
  },
];

const globalForFallback = globalThis as unknown as {
  __weddingFallbackWishes?: WishRecord[];
  __weddingFallbackRsvps?: RsvpRecord[];
};

function getStore(): WishRecord[] {
  if (!globalForFallback.__weddingFallbackWishes) {
    globalForFallback.__weddingFallbackWishes = [...seedWishes];
  }
  return globalForFallback.__weddingFallbackWishes;
}

function getRsvpStore(): RsvpRecord[] {
  if (!globalForFallback.__weddingFallbackRsvps) {
    globalForFallback.__weddingFallbackRsvps = [];
  }
  return globalForFallback.__weddingFallbackRsvps;
}

export function listFallbackRsvps(): RsvpRecord[] {
  return [...getRsvpStore()].sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );
}

export function addFallbackRsvp(input: RsvpRecordInput): RsvpRecord {
  const rec: RsvpRecord = {
    id: `local-rsvp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    ...input,
    created_at: new Date().toISOString(),
  };
  getRsvpStore().unshift(rec);
  return rec;
}

export function listFallbackWishes(): WishRecord[] {
  return [...getStore()].sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );
}

export function addFallbackWish(input: {
  sender_name: string;
  side: "groom" | "bride" | "both";
  message: string;
}): WishRecord {
  const wish: WishRecord = {
    id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    sender_name: input.sender_name,
    side: input.side,
    message: input.message,
    likes_count: 0,
    created_at: new Date().toISOString(),
  };
  getStore().unshift(wish);
  return wish;
}

export function likeFallbackWish(id: string): WishRecord | null {
  const wish = getStore().find((item) => item.id === id);
  if (!wish) return null;
  wish.likes_count += 1;
  return { ...wish };
}
