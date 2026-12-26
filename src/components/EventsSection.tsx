"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  CalendarPlus,
  Check,
  Clock,
  Copy,
  ExternalLink,
  MapPin,
  PhoneCall,
  Sparkles,
} from "lucide-react";
import {
  weddingConfig,
  type EventSlot,
  type FamilySide,
  type ResolvedInvitation,
} from "@/config/wedding";
import { downloadEventIcs } from "@/lib/calendar";
import { copyToClipboard } from "@/lib/clipboard";
import {
  getLocalizedBothDaysSummary,
  getLocalizedFamily,
  getLocalizedSlot,
  UI_TEXT,
  useLocale,
} from "@/lib/i18n";
import { SectionHeading } from "./BotanicalDecor";

interface EventsSectionProps {
  invitation: ResolvedInvitation;
}

const WEEKDAYS = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];
// Tháng 01/2027 bắt đầu vào Thứ 6 (4 ô trống T2..T5), có 31 ngày; ngày 16 là Thứ 7, ngày 17 là Chủ Nhật.
const JAN_2027_LEADING_BLANKS = 4;
const JAN_2027_DAYS = Array.from({ length: 31 }, (_, i) => i + 1);

function EventSlotCard({
  slot,
  highlighted,
  guestName,
  showVenueActions = true,
}: {
  slot: EventSlot;
  highlighted: boolean;
  guestName: string | null;
  showVenueActions?: boolean;
}) {
  const [copiedAddr, setCopiedAddr] = useState(false);
  const { locale } = useLocale();
  const t = UI_TEXT[locale].events;
  const family = weddingConfig.families[slot.side];
  const locFamily = getLocalizedFamily(slot.side, locale);
  const locSlot = getLocalizedSlot(slot, locale);
  const copyableAddress = slot.copyAddress || locSlot.address;

  const handleCopyAddress = async () => {
    const ok = await copyToClipboard(copyableAddress);
    if (ok) {
      setCopiedAddr(true);
      setTimeout(() => setCopiedAddr(false), 2200);
    }
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55 }}
      className={`relative overflow-hidden rounded-3xl p-5 transition sm:p-6 ${
        highlighted
          ? "border-2 border-rose-deep/75 bg-gradient-to-br from-[#172048]/92 via-[#1E2754]/92 to-[#13263B]/92 shadow-[0_22px_52px_-20px_rgba(2,5,20,0.9),0_0_24px_-8px_rgba(240,194,168,0.35)]"
          : "glass-card"
      }`}
    >
      {highlighted && (
        <div className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-rose-deep px-3.5 py-1 text-[11px] font-medium text-cream">
          <Sparkles className="h-3.5 w-3.5" />
          <span>
            {guestName ? t.invitedNamedBadge(guestName) : t.invitedBadge}
          </span>
        </div>
      )}

      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <span className="rounded-full border border-sage-main/30 bg-sage-soft px-3 py-1 text-xs font-semibold text-[#9CE0CD]">
          {locSlot.shortLabel}
        </span>
        <span className="font-serif text-lg font-semibold text-rose-deep">
          {locSlot.timeText} • {locSlot.weekday}
        </span>
      </div>

      <h3 className="mt-3 font-serif text-2xl font-semibold text-ink">
        {locSlot.title}
      </h3>
      <p className="mt-1 text-sm text-ink-soft">{locSlot.subtitle}</p>

      <div className="mt-4 space-y-2 rounded-2xl bg-cream/85 p-3.5 text-sm sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-2.5 text-ink">
          <div className="flex items-center gap-2.5">
            <Clock className="h-4 w-4 shrink-0 text-rose-deep" />
            <span>
              <strong>{locSlot.timeText}</strong> — {locSlot.weekday},{" "}
              <strong>{locSlot.dateText}</strong>
              {locSlot.lunarDate ? ` (${locSlot.lunarDate})` : ""}
            </span>
          </div>
          {!showVenueActions && (
            <button
              type="button"
              onClick={() => downloadEventIcs(locSlot, guestName)}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-rose-main/40 bg-blush/70 px-3 py-1.5 text-xs font-medium text-rose-deep transition hover:bg-blush"
            >
              <CalendarPlus className="h-3.5 w-3.5 shrink-0" />
              <span>{t.saveCalendarShort}</span>
            </button>
          )}
        </div>
        {showVenueActions && (
          <div className="flex items-start gap-2.5 text-ink-soft">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-rose-deep" />
            <div>
              <p className="font-medium text-ink">{locSlot.locationName}</p>
              <p className="text-xs leading-relaxed text-ink-soft">
                {locSlot.address}
              </p>
            </div>
          </div>
        )}
      </div>

      {showVenueActions && (
        <div className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap">
          <a
            href={slot.mapUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-shimmer inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-full bg-rose-deep px-4 py-2.5 text-xs font-semibold text-cream shadow-sm transition hover:bg-[#f7d0ba] sm:text-sm"
          >
            <MapPin className="h-4 w-4 shrink-0" />
            <span>{t.directionsBtn}</span>
            <ExternalLink className="h-3.5 w-3.5 shrink-0 opacity-80" />
          </a>
          <div className="grid grid-cols-2 gap-2 sm:flex sm:gap-2">
            <button
              type="button"
              onClick={handleCopyAddress}
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-rose-main/40 bg-cream px-3.5 py-2.5 text-xs font-medium text-rose-deep transition hover:bg-blush sm:px-4 sm:text-sm"
            >
              {copiedAddr ? (
                <>
                  <Check className="h-4 w-4 shrink-0 text-[#9CE0CD]" />
                  <span className="text-[#9CE0CD]">{t.copiedShort}</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4 shrink-0" />
                  <span>{t.copyAddr}</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => downloadEventIcs(locSlot, guestName)}
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-rose-main/40 bg-cream px-3.5 py-2.5 text-xs font-medium text-rose-deep transition hover:bg-blush sm:px-4 sm:text-sm"
            >
              <CalendarPlus className="h-4 w-4 shrink-0" />
              <span>{t.saveCalendarFull}</span>
            </button>
          </div>
          {family.contactPhone && (
            <a
              href={`tel:${family.contactPhone.replace(/\s+/g, "")}`}
              className="inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-full border border-sage-main/30 bg-sage-soft/90 px-4 py-2 text-xs font-medium text-[#9CE0CD] transition hover:bg-sage-soft"
            >
              <PhoneCall className="h-3.5 w-3.5 shrink-0" />
              <span>
                {t.callSupport(locFamily.contactName, family.contactPhone)}
              </span>
            </a>
          )}
        </div>
      )}
    </motion.div>
  );
}

function SharedVenueCard({ slot }: { slot: EventSlot }) {
  const [copiedAddr, setCopiedAddr] = useState(false);
  const { locale } = useLocale();
  const t = UI_TEXT[locale].events;
  const family = weddingConfig.families[slot.side];
  const locFamily = getLocalizedFamily(slot.side, locale);
  const locSlot = getLocalizedSlot(slot, locale);
  const copyableAddress = slot.copyAddress || locSlot.address;

  const handleCopyAddress = async () => {
    const ok = await copyToClipboard(copyableAddress);
    if (ok) {
      setCopiedAddr(true);
      setTimeout(() => setCopiedAddr(false), 2200);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
      className="glass-card rounded-3xl border border-rose-main/35 p-5 sm:p-6"
    >
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-blush-deep text-rose-deep">
          <MapPin className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <p className="text-[11px] font-semibold tracking-[0.18em] text-rose-deep uppercase">
            {t.sharedVenueLabel(locFamily.label)}
          </p>
          <p className="mt-1 font-serif text-xl font-semibold text-ink">
            {locSlot.locationName}
          </p>
          <p className="mt-0.5 text-xs leading-relaxed text-ink-soft">
            {locSlot.address}
          </p>
        </div>
      </div>

      <div className="mt-4 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap">
        <a
          href={slot.mapUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-shimmer inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-full bg-rose-deep px-4 py-2.5 text-xs font-semibold text-cream shadow-sm transition hover:bg-[#f7d0ba] sm:text-sm"
        >
          <MapPin className="h-4 w-4 shrink-0" />
          <span>{t.directionsBtn}</span>
          <ExternalLink className="h-3.5 w-3.5 shrink-0 opacity-80" />
        </a>

        <button
          type="button"
          onClick={handleCopyAddress}
          className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-rose-main/40 bg-cream px-4 py-2.5 text-xs font-medium text-rose-deep transition hover:bg-blush sm:text-sm"
        >
          {copiedAddr ? (
            <>
              <Check className="h-4 w-4 shrink-0 text-[#9CE0CD]" />
              <span className="text-[#9CE0CD]">{t.copiedAddr}</span>
            </>
          ) : (
            <>
              <Copy className="h-4 w-4 shrink-0" />
              <span>{t.copyAddr}</span>
            </>
          )}
        </button>

        {family.contactPhone && (
          <a
            href={`tel:${family.contactPhone.replace(/\s+/g, "")}`}
            className="inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-full border border-sage-main/30 bg-sage-soft/90 px-4 py-2 text-xs font-medium text-[#9CE0CD] transition hover:bg-sage-soft"
          >
            <PhoneCall className="h-3.5 w-3.5 shrink-0" />
            <span>
              {t.callSupport(locFamily.contactName, family.contactPhone)}
            </span>
          </a>
        )}
      </div>
    </motion.div>
  );
}

export function EventsSection({ invitation }: EventsSectionProps) {
  const [activeSide, setActiveSide] = useState<FamilySide>(
    invitation.preferredSide
  );
  const { locale } = useLocale();
  const t = UI_TEXT[locale].events;

  const activeFamily = weddingConfig.families[activeSide];
  const preferredLocFamily = getLocalizedFamily(invitation.preferredSide, locale);
  const spotlight = invitation.spotlightSlot;

  const displayedSlots = activeFamily.slots.map((slot) =>
    spotlight && spotlight.id === slot.id ? spotlight : slot
  );

  const sharesSingleVenue =
    displayedSlots.length > 1 &&
    displayedSlots.every(
      (s) =>
        s.mapUrl === displayedSlots[0]?.mapUrl &&
        s.locationName === displayedSlots[0]?.locationName
    );

  return (
    <section id="events" className="relative px-4 py-16 sm:py-24">
      <div className="mx-auto max-w-5xl">
        <SectionHeading
          script="Wedding Schedule"
          title={t.title}
          subtitle={t.subtitle}
        />

        {/* Warm Both-Days Banner (only when invited to both days) */}
        {invitation.invitedAllDays ? (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.65 }}
            className="mx-auto mb-8 max-w-2xl rounded-3xl border border-rose-main/50 bg-gradient-to-r from-blush/90 via-cream to-sage-soft/60 px-5 py-4 text-center shadow-sm"
          >
            <div className="inline-flex items-center gap-1.5 rounded-full bg-rose-deep px-3.5 py-1 text-[11px] font-medium text-cream">
              <Sparkles className="h-3.5 w-3.5" />
              <span>{t.bothDaysTitle}</span>
            </div>
            <p className="mt-2.5 text-sm leading-relaxed text-ink">
              {t.bothDaysLine(
                invitation.guestName || t.defaultFriend,
                preferredLocFamily.label,
                getLocalizedBothDaysSummary(invitation.preferredSide, locale)
              )}
            </p>
          </motion.div>
        ) : null}

        <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
          {/* Left: Dynamic Family Schedule Tabs + Cards */}
          <div className="lg:col-span-7">
            {/* Spring Morphing Tabs */}
            <div className="mx-auto mb-6 flex max-w-md rounded-full border border-rose-light/80 bg-blush/75 p-1.5">
              {(["groom", "bride"] as FamilySide[]).map((side) => {
                const locFam = getLocalizedFamily(side, locale);
                const selected = activeSide === side;
                return (
                  <button
                    key={side}
                    type="button"
                    onClick={() => setActiveSide(side)}
                    className={`relative flex-1 rounded-full px-3 py-2.5 text-xs font-medium transition-colors sm:px-4 sm:text-sm ${
                      selected ? "text-cream" : "text-ink-soft hover:text-ink"
                    }`}
                  >
                    {selected && (
                      <motion.span
                        layoutId="activeFamilyTab"
                        transition={{
                          type: "spring",
                          stiffness: 340,
                          damping: 28,
                        }}
                        className="absolute inset-0 rounded-full bg-rose-deep shadow-sm"
                      />
                    )}
                    <span className="relative z-10">
                      {locFam.label} ({locFam.personName})
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Dynamic Slot Cards for Selected Side */}
            <AnimatePresence mode="wait">
              <motion.div
                key={activeSide}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.35 }}
                className="space-y-4"
              >
                {displayedSlots.map((slot) => (
                  <EventSlotCard
                    key={slot.id}
                    slot={slot}
                    highlighted={
                      !invitation.invitedAllDays &&
                      invitation.highlightedSlotIds.includes(slot.id)
                    }
                    guestName={invitation.guestName}
                    showVenueActions={!sharesSingleVenue}
                  />
                ))}
                {sharesSingleVenue && displayedSlots[0] && (
                  <SharedVenueCard slot={displayedSlots[0]} />
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Right: January 2027 Mini Calendar with Hand-Drawn SVG Heart */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{ duration: 0.75 }}
            className="glass-card rounded-3xl p-6 sm:p-7 lg:col-span-5"
          >
            <div className="text-center">
              <p className="font-script text-2xl text-rose-deep">
                January 2027
              </p>
              <h3 className="font-serif text-xl font-semibold tracking-wider text-ink uppercase">
                {t.monthTitle}
              </h3>
            </div>

            <div className="mt-5 grid grid-cols-7 gap-1 text-center text-xs font-semibold text-ink-muted">
              {t.weekdays.map((wd) => (
                <div key={wd} className="py-1.5">
                  {wd}
                </div>
              ))}
            </div>

            <div className="mt-1 grid grid-cols-7 gap-1 text-center text-sm">
              {Array.from({ length: JAN_2027_LEADING_BLANKS }).map((_, idx) => (
                <div key={`blank-${idx}`} className="h-10" />
              ))}

              {JAN_2027_DAYS.map((day) => {
                const isWeddingDay = day === weddingConfig.couple.officialCalendarDay;
                const isPreWeddingDay = day === 16;
                const isGuestHighlight =
                  invitation.invitedAllDays
                    ? day === 16 || day === 17
                    : spotlight?.calendarDay === day;

                return (
                  <div
                    key={day}
                    className="relative flex h-10 items-center justify-center"
                  >
                    {isWeddingDay && (
                      <motion.svg
                        viewBox="0 0 44 44"
                        fill="none"
                        className="pointer-events-none absolute inset-0 m-auto h-10 w-10 text-rose-deep"
                      >
                        <motion.path
                          d="M22 36.5C22 36.5 7.5 27.6 7.5 16.8C7.5 11.7 11.4 8 16.1 8C19.1 8 21.1 9.6 22 11.7C22.9 9.6 24.9 8 27.9 8C32.6 8 36.5 11.7 36.5 16.8C36.5 27.6 22 36.5 22 36.5Z"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          fill="rgba(240, 194, 168, 0.22)"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          initial={{ pathLength: 0, opacity: 0 }}
                          whileInView={{ pathLength: 1, opacity: 1 }}
                          viewport={{ once: true, amount: 0.6 }}
                          transition={{
                            duration: 1.4,
                            delay: 0.25,
                            ease: "easeInOut",
                          }}
                        />
                      </motion.svg>
                    )}

                    {isPreWeddingDay && !isWeddingDay && (
                      <span
                        className={`pointer-events-none absolute inset-1 rounded-full ${
                          isGuestHighlight
                            ? "border-2 border-sage-main bg-sage-soft/90"
                            : "border border-dashed border-sage-main/70 bg-sage-soft/55"
                        }`}
                      />
                    )}

                    <span
                      className={`relative z-10 ${
                        isWeddingDay
                          ? "font-bold text-rose-deep"
                          : isPreWeddingDay
                          ? "font-semibold text-[#9CE0CD]"
                          : "text-ink-soft"
                      }`}
                    >
                      {day}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="mt-5 space-y-2 border-t border-rose-light/60 pt-4 text-xs text-ink-soft">
              {displayedSlots.map((slot, index) => {
                const locSlot = getLocalizedSlot(slot, locale);
                return (
                  <div key={slot.id} className="flex items-center gap-2">
                    <span
                      className={`h-3 w-3 shrink-0 rounded-full border ${
                        index === 0
                          ? "border-sage-main bg-sage-soft"
                          : "border-rose-deep bg-rose-light"
                      }`}
                    />
                    <span>
                      <strong>
                        {locSlot.dateText.slice(0, 5)} ({locSlot.weekday}
                        {locSlot.lunarDate ? ` · ${locSlot.lunarDate}` : ""})
                      </strong>
                      : {locSlot.title} · <strong>{locSlot.timeText}</strong>
                    </span>
                  </div>
                );
              })}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
