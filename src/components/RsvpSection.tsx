"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CheckCircle2, Heart, Loader2, Send, Users } from "lucide-react";
import {
  getAllSlots,
  getBothDaysSlotId,
  getFamilySlots,
  isBothDaysSlotId,
  type GuestSide,
  type ResolvedInvitation,
} from "@/config/wedding";
import {
  getLocalizedBothDaysSummary,
  getLocalizedSlot,
  UI_TEXT,
  useLocale,
} from "@/lib/i18n";
import { SectionHeading } from "./BotanicalDecor";

interface RsvpSectionProps {
  invitation: ResolvedInvitation;
}

export function RsvpSection({ invitation }: RsvpSectionProps) {
  const { locale } = useLocale();
  const t = UI_TEXT[locale].rsvp;
  const initialFamilySide = invitation.hasExplicitSide
    ? invitation.preferredSide
    : "groom";
  const initialSide: GuestSide = initialFamilySide;

  const initialSlots = getFamilySlots(initialFamilySide);

  const initialSlotId = invitation.invitedAllDays
    ? getBothDaysSlotId(initialSide)
    : invitation.spotlightSlot?.id || initialSlots[0]?.id || "groom-sun-am";

  const [guestName, setGuestName] = useState(invitation.guestName || "");
  const [side, setSide] = useState<GuestSide>(initialSide);
  const [eventSlot, setEventSlot] = useState(initialSlotId);
  const [attendance, setAttendance] = useState<
    "attending" | "declined" | "maybe"
  >("attending");
  const [guestCount, setGuestCount] = useState(1);
  const [note, setNote] = useState("");
  const [website, setWebsite] = useState(""); // Honeypot

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const availableSlots = useMemo(() => {
    const baseSlots = side === "both" ? getAllSlots() : getFamilySlots(side);
    if (
      invitation.spotlightSlot &&
      !baseSlots.some((s) => s.id === invitation.spotlightSlot?.id)
    ) {
      return [invitation.spotlightSlot, ...baseSlots];
    }
    return baseSlots.map((slot) =>
      invitation.spotlightSlot && slot.id === invitation.spotlightSlot.id
        ? invitation.spotlightSlot
        : slot
    );
  }, [side, invitation.spotlightSlot]);

  const bothDaysOptionId = getBothDaysSlotId(side);

  const handleSideChange = (nextSide: GuestSide) => {
    setSide(nextSide);
    if (isBothDaysSlotId(eventSlot)) {
      setEventSlot(getBothDaysSlotId(nextSide));
      return;
    }
    const nextSlots =
      nextSide === "both" ? getAllSlots() : getFamilySlots(nextSide);
    if (nextSlots.length > 0 && !nextSlots.some((s) => s.id === eventSlot)) {
      setEventSlot(nextSlots[0].id);
    }
  };

  const triggerPastelConfetti = async () => {
    const { default: confetti } = await import("canvas-confetti");
    confetti({
      particleCount: 70,
      spread: 75,
      origin: { y: 0.7 },
      colors: ["#F4CFD7", "#D8929E", "#DCE8E0", "#FFF5E8", "#B86F7C"],
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (guestName.trim().length < 2) {
      setErrorMsg(t.errName);
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          guestName: guestName.trim(),
          side,
          eventSlot,
          attendance,
          guestCount: attendance === "declined" ? 0 : guestCount,
          note: note.trim(),
          website,
        }),
      });

      const payload = (await response.json()) as {
        ok?: boolean;
        error?: string;
      };

      if (!response.ok || !payload.ok) {
        setErrorMsg(payload.error || t.errGeneric);
        return;
      }

      setSubmitted(true);
      void triggerPastelConfetti();
    } catch {
      setErrorMsg(t.errNetwork);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="rsvp" className="relative px-4 py-16 sm:py-24">
      <div className="mx-auto max-w-2xl">
        <SectionHeading
          script="Join Us"
          title={t.title}
          subtitle={t.subtitle}
        />

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.75 }}
          className="glass-card overflow-hidden rounded-3xl p-6 sm:p-9"
        >
          <AnimatePresence mode="wait">
            {submitted ? (
              <motion.div
                key="rsvp-success"
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="py-6 text-center"
              >
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-sage-main/30 bg-sage-soft text-[#9CE0CD]">
                  <CheckCircle2 className="h-9 w-9" />
                </div>
                <h3 className="mt-4 font-serif text-3xl font-semibold text-ink">
                  {t.thankYou(guestName)}
                </h3>
                <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ink-soft">
                  {attendance === "declined" ? t.declinedMsg : t.attendingMsg}
                </p>

                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <a
                    href="#guestbook"
                    className="btn-shimmer inline-flex items-center gap-2 rounded-full bg-rose-deep px-6 py-2.5 text-sm font-medium text-cream"
                  >
                    <Heart className="h-4 w-4 fill-cream/80" />
                    <span>{t.writeMoreWishes}</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="rounded-full border border-rose-main/35 bg-cream px-5 py-2.5 text-sm font-medium text-ink-soft transition hover:bg-blush"
                  >
                    {t.updateInfo}
                  </button>
                </div>
              </motion.div>
            ) : (
              <motion.form
                key="rsvp-form"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onSubmit={handleSubmit}
                className="space-y-5"
              >
                {/* Honeypot hidden field */}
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

                {/* Guest Name (No Email Required) */}
                <div>
                  <label
                    htmlFor="rsvp-name"
                    className="mb-1.5 block text-xs font-semibold tracking-wider text-ink-soft uppercase"
                  >
                    {t.nameLabel}
                  </label>
                  <input
                    id="rsvp-name"
                    type="text"
                    required
                    maxLength={100}
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder={t.namePlaceholder}
                    className="w-full rounded-2xl border border-rose-light bg-cream/90 px-4 py-3 text-base text-ink outline-none transition placeholder:text-ink-muted focus:border-rose-main focus:ring-2 focus:ring-rose-light/60 sm:text-sm"
                  />
                </div>

                {/* Family Side Selector */}
                <div>
                  <span className="mb-2 block text-xs font-semibold tracking-wider text-ink-soft uppercase">
                    {t.sideLabel}
                  </span>
                  <div className="grid grid-cols-3 gap-2">
                    {(
                      [
                        { id: "groom", label: t.sideOptions.groom },
                        { id: "bride", label: t.sideOptions.bride },
                        { id: "both", label: t.sideOptions.both },
                      ] as const
                    ).map((option) => {
                      const active = side === option.id;
                      return (
                        <button
                          key={option.id}
                          type="button"
                          onClick={() => handleSideChange(option.id)}
                          className={`rounded-2xl border px-3 py-2.5 text-xs font-medium transition sm:text-sm ${
                            active
                              ? "border-rose-deep bg-rose-deep text-cream shadow-xs"
                              : "border-rose-light bg-cream text-ink-soft hover:bg-blush"
                          }`}
                        >
                          {option.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Dynamic Event Slot Selector */}
                <div>
                  <label
                    htmlFor="rsvp-slot"
                    className="mb-1.5 block text-xs font-semibold tracking-wider text-ink-soft uppercase"
                  >
                    {t.slotLabel}
                  </label>
                  <select
                    id="rsvp-slot"
                    value={eventSlot}
                    onChange={(e) => setEventSlot(e.target.value)}
                    className="w-full rounded-2xl border border-rose-light bg-cream/90 px-4 py-3 text-base text-ink outline-none transition focus:border-rose-main focus:ring-2 focus:ring-rose-light/60 sm:text-sm"
                  >
                    <option value={bothDaysOptionId}>
                      {t.bothDaysOption(getLocalizedBothDaysSummary(side, locale))}
                    </option>
                    {availableSlots.map((slot) => {
                      const locSlot = getLocalizedSlot(slot, locale);
                      return (
                        <option key={slot.id} value={slot.id}>
                          {locSlot.title} — {locSlot.timeText} ({locSlot.weekday},{" "}
                          {locSlot.dateText})
                        </option>
                      );
                    })}
                  </select>
                </div>

                {/* Attendance Status */}
                <div>
                  <span className="mb-2 block text-xs font-semibold tracking-wider text-ink-soft uppercase">
                    {t.attendanceLabel}
                  </span>
                  <div className="grid gap-2 sm:grid-cols-3">
                    {(
                      [
                        { id: "attending", label: t.attendanceOptions.attending },
                        { id: "maybe", label: t.attendanceOptions.maybe },
                        { id: "declined", label: t.attendanceOptions.declined },
                      ] as const
                    ).map((item) => {
                      const active = attendance === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setAttendance(item.id)}
                          className={`rounded-2xl border px-3 py-2.5 text-xs font-semibold transition sm:text-sm ${
                            active
                              ? item.id === "attending"
                                ? "border-[#86D3C1] bg-[#86D3C1] text-[#090E23]"
                                : "border-rose-deep bg-rose-deep text-cream"
                              : "border-rose-light bg-cream text-ink-soft hover:bg-blush"
                          }`}
                        >
                          {item.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Guest Count (smoothly animates out when declined) */}
                <AnimatePresence initial={false}>
                  {attendance !== "declined" && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.25 }}
                      className="overflow-hidden"
                    >
                      <span className="mb-2 flex items-center gap-1.5 text-xs font-semibold tracking-wider text-ink-soft uppercase">
                        <Users className="h-3.5 w-3.5 text-rose-deep" />
                        <span>{t.guestCountLabel}</span>
                      </span>
                      <div className="grid grid-cols-5 gap-2">
                        {[1, 2, 3, 4, 5].map((num) => (
                          <button
                            key={num}
                            type="button"
                            onClick={() => setGuestCount(num)}
                            className={`rounded-2xl border py-2.5 text-sm font-medium transition ${
                              guestCount === num
                                ? "border-rose-deep bg-blush-deep text-rose-deep"
                                : "border-rose-light bg-cream text-ink-soft hover:bg-blush"
                            }`}
                          >
                            {num === 5 ? "5+" : num}
                          </button>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Optional Note */}
                <div>
                  <label
                    htmlFor="rsvp-note"
                    className="mb-1.5 block text-xs font-semibold tracking-wider text-ink-soft uppercase"
                  >
                    {t.noteLabel}
                  </label>
                  <textarea
                    id="rsvp-note"
                    rows={3}
                    maxLength={500}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder={t.notePlaceholder}
                    className="w-full resize-none rounded-2xl border border-rose-light bg-cream/90 px-4 py-3 text-base text-ink outline-none transition placeholder:text-ink-muted focus:border-rose-main focus:ring-2 focus:ring-rose-light/60 sm:text-sm"
                  />
                </div>

                {errorMsg && (
                  <p className="rounded-xl border border-[#F3A8B8]/30 bg-[#35192B] px-4 py-2.5 text-xs font-medium text-[#F7B6C4]">
                    {errorMsg}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-shimmer flex w-full items-center justify-center gap-2 rounded-full bg-rose-deep py-3.5 text-sm font-semibold text-cream shadow-[0_0_28px_-6px_rgba(240,194,168,0.65)] transition hover:bg-[#f7d0ba] disabled:opacity-65"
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
              </motion.form>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
