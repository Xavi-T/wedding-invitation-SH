"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Heart, Loader2, MessageCircleHeart, Send, Sparkles } from "lucide-react";
import {
  weddingConfig,
  type GuestSide,
  type ResolvedInvitation,
} from "@/config/wedding";
import { getSupabaseBrowserClient, type WishRecord } from "@/lib/supabase";
import { EN_WISH_PRESETS, UI_TEXT, useLocale } from "@/lib/i18n";
import { SectionHeading } from "./BotanicalDecor";

interface GuestbookSectionProps {
  invitation: ResolvedInvitation;
  initialWishes: WishRecord[];
}

const SIDE_BADGE: Record<GuestSide, { text: string; className: string }> = {
  groom: {
    text: "Nhà Trai",
    className: "border border-sage-main/30 bg-sage-soft text-[#9CE0CD]",
  },
  bride: {
    text: "Nhà Gái",
    className: "border border-rose-deep/30 bg-blush-deep text-rose-deep",
  },
  both: {
    text: "Bạn chung",
    className: "border border-[#F4D3A4]/30 bg-[#2A2644] text-[#F4D3A4]",
  },
};

function formatWishTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Asia/Ho_Chi_Minh",
    }).format(new Date(iso));
  } catch {
    return "";
  }
}

export function GuestbookSection({
  invitation,
  initialWishes,
}: GuestbookSectionProps) {
  const { locale } = useLocale();
  const t = UI_TEXT[locale].guestbook;
  const activePresets =
    locale === "en" ? EN_WISH_PRESETS : weddingConfig.wishPresets;
  const [wishes, setWishes] = useState<WishRecord[]>(initialWishes);
  const [filterSide, setFilterSide] = useState<"all" | GuestSide>("all");

  const [senderName, setSenderName] = useState(invitation.guestName || "");
  const [side, setSide] = useState<GuestSide>(
    invitation.hasExplicitSide ? invitation.preferredSide : "both"
  );
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); // Honeypot

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [justSent, setJustSent] = useState(false);
  const [likedIds, setLikedIds] = useState<Record<string, boolean>>({});

  // Subscribe to Supabase Realtime so wishes appear live for everyone viewing
  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;

    const channel = supabase
      .channel("public-wishes-feed")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "wishes" },
        (payload) => {
          const incoming = payload.new as WishRecord;
          setWishes((prev) =>
            prev.some((w) => w.id === incoming.id) ? prev : [incoming, ...prev]
          );
        }
      )
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "wishes" },
        (payload) => {
          const updated = payload.new as WishRecord;
          setWishes((prev) =>
            prev.map((w) => (w.id === updated.id ? { ...w, ...updated } : w))
          );
        }
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (senderName.trim().length < 2) {
      setErrorMsg(t.errName);
      return;
    }
    if (message.trim().length < 4) {
      setErrorMsg(t.errMessage);
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/wishes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          senderName: senderName.trim(),
          side,
          message: message.trim(),
          website,
        }),
      });

      const payload = (await response.json()) as {
        wish?: WishRecord;
        error?: string;
      };

      if (!response.ok || !payload.wish) {
        setErrorMsg(payload.error || "Chưa thể gửi lời chúc, vui lòng thử lại.");
        return;
      }

      const createdWish = payload.wish;
      setWishes((prev) =>
        prev.some((w) => w.id === createdWish.id) ? prev : [createdWish, ...prev]
      );
      setMessage("");
      setJustSent(true);
      void import("canvas-confetti").then(({ default: confetti }) => {
        confetti({
          particleCount: 45,
          spread: 60,
          origin: { y: 0.72 },
          colors: ["#F4CFD7", "#D8929E", "#DCE8E0", "#FFF5E8"],
        });
      });
      setTimeout(() => setJustSent(false), 3500);
    } catch {
      setErrorMsg(t.errNetwork);
    } finally {
      setSubmitting(false);
    }
  };

  const handleLike = async (wishId: string) => {
    if (likedIds[wishId]) return;
    setLikedIds((prev) => ({ ...prev, [wishId]: true }));
    setWishes((prev) =>
      prev.map((w) =>
        w.id === wishId ? { ...w, likes_count: w.likes_count + 1 } : w
      )
    );

    try {
      await fetch(`/api/wishes/${encodeURIComponent(wishId)}/like`, {
        method: "POST",
      });
    } catch {
      // Optimistic UI stays smooth
    }
  };

  const filteredWishes =
    filterSide === "all"
      ? wishes
      : wishes.filter((item) => item.side === filterSide);

  return (
    <section
      id="guestbook"
      className="relative px-4 py-16 sm:py-24"
    >
      <div className="mx-auto max-w-5xl">
        <SectionHeading
          script="Guestbook & Wishes"
          title={t.title}
          subtitle={t.subtitle}
        />

        <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
          {/* Left: Wish Composer */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.7 }}
            className="glass-card rounded-3xl p-6 lg:sticky lg:top-8 lg:col-span-5"
          >
            <div className="mb-4 flex items-center gap-2 text-rose-deep">
              <MessageCircleHeart className="h-5 w-5" />
              <h3 className="font-serif text-xl font-semibold text-ink">
                {t.composerTitle}
              </h3>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <input
                type="text"
                name="website"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                tabIndex={-1}
                autoComplete="off"
                className="hidden"
                aria-hidden="true"
              />

              <div>
                <label
                  htmlFor="wish-name"
                  className="mb-1 block text-xs font-semibold tracking-wider text-ink-soft uppercase"
                >
                  {t.nameLabel}
                </label>
                <input
                  id="wish-name"
                  type="text"
                  required
                  maxLength={80}
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  placeholder={t.namePlaceholder}
                  className="w-full rounded-2xl border border-rose-light bg-cream px-4 py-2.5 text-base text-ink outline-none transition placeholder:text-ink-muted focus:border-rose-main focus:ring-2 focus:ring-rose-light/60 sm:text-sm"
                />
              </div>

              <div>
                <span className="mb-1.5 block text-xs font-semibold tracking-wider text-ink-soft uppercase">
                  {t.sideLabel}
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: "groom", label: t.sideOptions.groom },
                      { id: "bride", label: t.sideOptions.bride },
                      { id: "both", label: t.sideOptions.both },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setSide(opt.id)}
                      className={`rounded-xl border py-2 text-xs font-medium transition ${
                        side === opt.id
                          ? "border-rose-deep bg-rose-deep text-cream"
                          : "border-rose-light bg-cream text-ink-soft hover:bg-blush"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="wish-message"
                  className="mb-1 block text-xs font-semibold tracking-wider text-ink-soft uppercase"
                >
                  {t.messageLabel}
                </label>
                <textarea
                  id="wish-message"
                  rows={4}
                  required
                  maxLength={500}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={t.messagePlaceholder}
                  className="w-full resize-none rounded-2xl border border-rose-light bg-cream px-4 py-3 text-base text-ink outline-none transition placeholder:text-ink-muted focus:border-rose-main focus:ring-2 focus:ring-rose-light/60 sm:text-sm"
                />
              </div>

              {/* 1-Tap Preset Wishes */}
              <div>
                <p className="mb-1.5 flex items-center gap-1 text-[11px] font-medium text-ink-muted">
                  <Sparkles className="h-3 w-3 text-rose-main" />
                  <span>{t.presetHint}</span>
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {activePresets.slice(0, 3).map((preset, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setMessage(preset)}
                      className="rounded-full border border-rose-light/80 bg-blush/65 px-3 py-1 text-[11px] text-ink-soft transition hover:border-rose-main hover:bg-blush hover:text-rose-deep"
                    >
                      {t.presetChip(idx + 1)}
                    </button>
                  ))}
                </div>
              </div>

              {errorMsg && (
                <p className="rounded-xl border border-[#F3A8B8]/30 bg-[#35192B] px-3.5 py-2 text-xs font-medium text-[#F7B6C4]">
                  {errorMsg}
                </p>
              )}

              {justSent && (
                <p className="rounded-xl border border-sage-main/30 bg-sage-soft px-3.5 py-2 text-xs font-medium text-[#9CE0CD]">
                  {t.sentSuccess}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="btn-shimmer flex w-full items-center justify-center gap-2 rounded-full bg-rose-deep py-3 text-sm font-semibold text-cream shadow-sm transition hover:bg-[#f7d0ba] disabled:opacity-65"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>{t.submittingBtn}</span>
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    <span>{t.submitBtn}</span>
                  </>
                )}
              </button>
            </form>
          </motion.div>

          {/* Right: Public Wishes Wall (Readable immediately by everyone) */}
          <div className="lg:col-span-7">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm font-medium text-ink-soft">
                <span className="font-semibold text-rose-deep">
                  {filteredWishes.length}
                </span>{" "}
                {t.wallCountSuffix}
              </p>

              <div className="flex gap-1.5 rounded-full border border-rose-light/70 bg-cream/90 p-1">
                {(
                  [
                    { id: "all", label: t.filterAll },
                    { id: "groom", label: t.sideOptions.groom },
                    { id: "bride", label: t.sideOptions.bride },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFilterSide(tab.id)}
                    className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                      filterSide === tab.id
                        ? "bg-rose-deep text-cream"
                        : "text-ink-soft hover:text-ink"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="max-h-[560px] space-y-3.5 overflow-y-auto pr-1">
              <AnimatePresence initial={false}>
                {filteredWishes.length === 0 ? (
                  <div className="glass-card rounded-3xl p-8 text-center text-sm text-ink-soft">
                    {t.emptyWall}
                  </div>
                ) : (
                  filteredWishes.map((wish) => {
                    const badge = SIDE_BADGE[wish.side] ?? SIDE_BADGE.both;
                    const badgeText =
                      t.sideOptions[wish.side] ?? t.sideOptions.both;
                    const isLiked = Boolean(likedIds[wish.id]);
                    return (
                      <motion.article
                        key={wish.id}
                        layout
                        initial={{ opacity: 0, y: 16, scale: 0.97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.96 }}
                        transition={{ duration: 0.35 }}
                        className="glass-card rounded-2xl p-5"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <h4 className="font-semibold text-ink">
                                {wish.sender_name}
                              </h4>
                              <span
                                className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${badge.className}`}
                              >
                                {badgeText}
                              </span>
                            </div>
                            <p className="mt-0.5 text-[11px] text-ink-muted">
                              {formatWishTime(wish.created_at)}
                            </p>
                          </div>

                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.85 }}
                            onClick={() => handleLike(wish.id)}
                            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium transition ${
                              isLiked
                                ? "border-rose-main bg-blush-deep text-rose-deep"
                                : "border-rose-light/80 bg-cream text-ink-soft hover:border-rose-main hover:text-rose-deep"
                            }`}
                            aria-label="Thả tim lời chúc"
                          >
                            <Heart
                              className={`h-3.5 w-3.5 ${
                                isLiked ? "fill-rose-deep text-rose-deep" : ""
                              }`}
                            />
                            <span>{wish.likes_count}</span>
                          </motion.button>
                        </div>

                        <p className="mt-3 text-sm leading-relaxed whitespace-pre-line text-ink-soft">
                          {wish.message}
                        </p>
                      </motion.article>
                    );
                  })
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
