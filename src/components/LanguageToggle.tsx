"use client";

import { Globe } from "lucide-react";
import { useLocale } from "@/lib/i18n";

export function LanguageToggle() {
  const { locale, setLocale } = useLocale();

  return (
    <div
      role="group"
      aria-label="Language switcher"
      className="safe-top-control fixed left-3.5 z-[60] sm:left-6"
    >
      <div className="glass-card flex items-center gap-0.5 rounded-full p-1 shadow-lg">
        <span className="flex h-7 w-7 items-center justify-center rounded-full text-rose-deep/90">
          <Globe className="h-3.5 w-3.5" />
        </span>
        <button
          type="button"
          onClick={() => setLocale("vi")}
          aria-pressed={locale === "vi"}
          className={`min-h-[30px] rounded-full px-2.5 text-[11px] font-semibold tracking-wider transition ${
            locale === "vi"
              ? "bg-rose-deep text-cream shadow-2xs"
              : "text-ink-soft hover:text-ink"
          }`}
        >
          VI
        </button>
        <button
          type="button"
          onClick={() => setLocale("en")}
          aria-pressed={locale === "en"}
          className={`min-h-[30px] rounded-full px-2.5 text-[11px] font-semibold tracking-wider transition ${
            locale === "en"
              ? "bg-rose-deep text-cream shadow-2xs"
              : "text-ink-soft hover:text-ink"
          }`}
        >
          EN
        </button>
      </div>
    </div>
  );
}
