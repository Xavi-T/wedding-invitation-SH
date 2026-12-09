"use client";

import { CalendarHeart, Gift, HeartHandshake, Images, MessageCircleHeart } from "lucide-react";

interface FloatingNavProps {
  onOpenGift: () => void;
}

export function FloatingNav({ onOpenGift }: FloatingNavProps) {
  return (
    <nav
      aria-label="Điều hướng nhanh"
      className="fixed bottom-4 left-1/2 z-40 -translate-x-1/2"
    >
      <div className="glass-card flex items-center gap-1 rounded-full px-2 py-1.5 shadow-[0_14px_34px_-12px_rgba(184,111,124,0.4)]">
        <a
          href="#events"
          className="flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-medium text-ink-soft transition hover:bg-blush hover:text-rose-deep"
        >
          <CalendarHeart className="h-4 w-4" />
          <span className="hidden sm:inline">Lịch trình</span>
        </a>
        <a
          href="#gallery"
          className="flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-medium text-ink-soft transition hover:bg-blush hover:text-rose-deep"
        >
          <Images className="h-4 w-4" />
          <span className="hidden sm:inline">Album</span>
        </a>
        <a
          href="#rsvp"
          className="flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-medium text-ink-soft transition hover:bg-blush hover:text-rose-deep"
        >
          <HeartHandshake className="h-4 w-4" />
          <span>RSVP</span>
        </a>
        <a
          href="#guestbook"
          className="flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-medium text-ink-soft transition hover:bg-blush hover:text-rose-deep"
        >
          <MessageCircleHeart className="h-4 w-4" />
          <span>Lời chúc</span>
        </a>
        <button
          type="button"
          onClick={onOpenGift}
          className="btn-shimmer flex items-center gap-1.5 rounded-full bg-rose-deep px-3.5 py-2 text-xs font-medium text-cream shadow-xs transition hover:bg-[#a9616e]"
        >
          <Gift className="h-4 w-4" />
          <span>Mừng cưới</span>
        </button>
      </div>
    </nav>
  );
}
