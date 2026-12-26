"use client";

import {
  CalendarHeart,
  Gift,
  HeartHandshake,
  Images,
  MessageCircleHeart,
} from "lucide-react";
import { UI_TEXT, useLocale } from "@/lib/i18n";

interface FloatingNavProps {
  onOpenGift: () => void;
}

export function FloatingNav({ onOpenGift }: FloatingNavProps) {
  const { locale } = useLocale();
  const t = UI_TEXT[locale].nav;

  return (
    <nav
      aria-label="Quick navigation"
      className="safe-bottom-nav fixed left-1/2 z-40 w-max max-w-[calc(100vw-20px)] -translate-x-1/2"
    >
      <div className="glass-card flex items-center gap-0.5 rounded-full px-1.5 py-1.5 shadow-[0_14px_34px_-12px_rgba(184,111,124,0.45)] sm:gap-1 sm:px-2">
        <a
          href="#events"
          aria-label={t.schedule}
          className="flex min-h-[40px] items-center gap-1.5 rounded-full px-2.5 py-2 text-[11px] font-medium text-ink-soft transition hover:bg-blush hover:text-rose-deep sm:px-3 sm:text-xs"
        >
          <CalendarHeart className="h-4 w-4 shrink-0" />
          <span className="hidden sm:inline">{t.schedule}</span>
        </a>
        <a
          href="#rsvp"
          aria-label={t.rsvp}
          className="btn-shimmer flex min-h-[40px] items-center gap-1 rounded-full bg-rose-deep px-3 py-2 text-[11px] font-semibold text-cream shadow-xs transition hover:bg-[#f7d0ba] sm:gap-1.5 sm:px-3.5 sm:text-xs"
        >
          <HeartHandshake className="h-4 w-4 shrink-0" />
          <span>{t.rsvp}</span>
        </a>
        <a
          href="#guestbook"
          className="flex min-h-[40px] items-center gap-1 rounded-full px-2 py-2 text-[11px] font-medium text-ink-soft transition hover:bg-blush hover:text-rose-deep sm:gap-1.5 sm:px-3 sm:text-xs"
        >
          <MessageCircleHeart className="h-4 w-4 shrink-0" />
          <span>{t.wishes}</span>
        </a>
        <a
          href="#gallery"
          aria-label={t.album}
          className="flex min-h-[40px] items-center gap-1.5 rounded-full px-2.5 py-2 text-[11px] font-medium text-ink-soft transition hover:bg-blush hover:text-rose-deep sm:px-3 sm:text-xs"
        >
          <Images className="h-4 w-4 shrink-0" />
          <span className="hidden sm:inline">{t.album}</span>
        </a>
        <button
          type="button"
          onClick={onOpenGift}
          className="flex min-h-[40px] items-center gap-1 rounded-full px-2 py-2 text-[11px] font-medium text-ink-soft transition hover:bg-blush hover:text-rose-deep sm:gap-1.5 sm:px-3 sm:text-xs"
        >
          <Gift className="h-4 w-4 shrink-0" />
          <span>{t.gift}</span>
        </button>
      </div>
    </nav>
  );
}
