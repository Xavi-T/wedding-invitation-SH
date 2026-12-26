"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useSpring, useTransform } from "motion/react";
import { ChevronDown, Heart, Sparkles } from "lucide-react";
import { weddingConfig, type ResolvedInvitation } from "@/config/wedding";
import { getLocalizedSlot, UI_TEXT, useLocale } from "@/lib/i18n";
import { PastelPhotoPlaceholder } from "./BotanicalDecor";
import { TiltFoilCard } from "./TiltFoilCard";

interface HeroSectionProps {
  invitation: ResolvedInvitation;
  heroCover: string | null;
  fallbackPhoto: string | null;
}

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function computeTimeLeft(targetIso: string): TimeLeft {
  const diff = Math.max(0, new Date(targetIso).getTime() - Date.now());
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { days, hours, minutes, seconds };
}

export function HeroSection({
  invitation,
  heroCover,
  fallbackPhoto,
}: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 26,
    mass: 0.4,
  });

  const photoY = useTransform(smoothProgress, [0, 1], [0, 64]);
  const photoScale = useTransform(smoothProgress, [0, 1], [1, 1.07]);
  const textY = useTransform(smoothProgress, [0, 1], [0, -28]);

  const [timeLeft, setTimeLeft] = useState<TimeLeft | null>(null);

  useEffect(() => {
    const update = () => setTimeLeft(computeTimeLeft(invitation.countdownIso));
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, [invitation.countdownIso]);

  const { locale } = useLocale();
  const t = UI_TEXT[locale].hero;
  const coverSrc = heroCover || fallbackPhoto;

  const localizedCountdownLabel = (() => {
    if (locale === "vi") return invitation.countdownLabel;
    if (invitation.spotlightSlot) {
      const s = getLocalizedSlot(invitation.spotlightSlot, "en");
      return `${t.countdownPrefix} ${s.title} • ${s.timeText} (${s.dateText})`;
    }
    if (invitation.invitedAllDays) {
      const firstSlot = weddingConfig.families[invitation.preferredSide].slots[0];
      return firstSlot
        ? `${t.countdownPrefix} our first celebration • ${firstSlot.timeText} (${firstSlot.dateText})`
        : t.countdownDefault;
    }
    if (invitation.hasExplicitSide) {
      const mainSlot =
        weddingConfig.families[invitation.preferredSide].slots[1] ??
        weddingConfig.families[invitation.preferredSide].slots[0];
      if (mainSlot) {
        const s = getLocalizedSlot(mainSlot, "en");
        return `${t.countdownPrefix} ${s.title} • ${s.timeText} (17/01/2027)`;
      }
    }
    return t.countdownDefault;
  })();

  const countdownUnits = [
    {
      label: t.days,
      value: timeLeft ? String(timeLeft.days).padStart(2, "0") : "--",
    },
    {
      label: t.hours,
      value: timeLeft ? String(timeLeft.hours).padStart(2, "0") : "--",
    },
    {
      label: t.minutes,
      value: timeLeft ? String(timeLeft.minutes).padStart(2, "0") : "--",
    },
    {
      label: t.seconds,
      value: timeLeft ? String(timeLeft.seconds).padStart(2, "0") : "--",
    },
  ];

  return (
    <section
      ref={sectionRef}
      id="hero"
      className="relative overflow-hidden px-4 pt-9 pb-14 sm:pt-16 sm:pb-24"
    >
      {/* Background Soft Pastel Halo */}
      <div className="pointer-events-none absolute top-10 left-1/2 h-[420px] w-[420px] -translate-x-1/2 rounded-full bg-rose-light/30 blur-3xl" />

      <div className="relative mx-auto flex max-w-4xl flex-col items-center text-center">
        {/* Top Script Tagline */}
        <motion.div
          style={{ y: textY }}
          className="flex flex-col items-center"
        >
          <motion.span
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65 }}
            className="inline-flex items-center gap-2 rounded-full border border-rose-main/25 bg-cream/90 px-4 py-1.5 text-[11px] font-medium tracking-[0.24em] text-rose-deep uppercase shadow-xs"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>{weddingConfig.couple.tagline}</span>
          </motion.span>

          {/* Personalized Guest Greeting */}
          {invitation.guestName && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.08 }}
              className="mt-4 rounded-2xl border border-rose-light/80 bg-blush/85 px-4 py-2 text-sm text-ink shadow-xs sm:mt-5 sm:px-5 sm:py-2.5"
            >
              {t.invitedPrefix}{" "}
              <span className="font-semibold text-rose-deep">
                {invitation.guestName}
              </span>
            </motion.div>
          )}

          {/* Kinetic Couple Names (GPU-composited transform + opacity) */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
            className="mt-4 font-serif text-[42px] leading-[1.12] font-semibold tracking-tight text-ink sm:mt-5 sm:text-6xl md:text-7xl"
          >
            <span>
              {locale === "en" ? "Van Son" : weddingConfig.couple.groomName}
            </span>
            <span className="mx-2 inline-block font-script text-4xl font-normal text-rose-main sm:mx-4 sm:text-6xl">
              &amp;
            </span>
            <span>
              {locale === "en" ? "Lan Huong" : weddingConfig.couple.brideName}
            </span>
          </motion.h1>

          {/* Clear Two-Day Wedding Dates */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.28 }}
            className="mt-4 text-center text-sm text-ink-soft"
          >
            <p className="font-serif text-base leading-relaxed tracking-[0.14em] text-ink sm:text-lg">
              <span>{t.satDate}</span>
              <span className="mx-2.5 hidden text-rose-main/75 sm:inline">•</span>
              <br className="sm:hidden" />
              <span>{t.sunDate}</span>
            </p>
          </motion.div>
        </motion.div>

        {/* Signature Korean Arch Portrait with 3D Holographic Foil Tilt + Scroll Parallax */}
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.85, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="relative mt-7 w-full max-w-[300px] sm:mt-10 sm:max-w-[370px]"
        >
          <TiltFoilCard maxTilt={8} foilShapeClass="arch-frame">
            {/* Decorative Double Arch Border */}
            <div className="arch-frame pointer-events-none absolute -inset-2.5 border border-[#F0C2A8]/45 sm:-inset-3" />
            <div className="arch-frame pointer-events-none absolute -inset-1 border border-[#F0C2A8]/20 sm:-inset-1.5" />

            <div className="arch-frame relative overflow-hidden bg-blush shadow-[0_28px_65px_-20px_rgba(2,5,22,0.92)]">
              <motion.div style={{ y: photoY, scale: photoScale }}>
                {coverSrc ? (
                  <img
                    src={coverSrc}
                    alt={`Ảnh cưới ${weddingConfig.couple.displayTitle}`}
                    fetchPriority="high"
                    decoding="async"
                    className="aspect-[3/4] w-full object-cover object-top"
                  />
                ) : (
                  <PastelPhotoPlaceholder
                    arch
                    label={weddingConfig.couple.displayTitle}
                    sublabel="Thả ảnh bìa cover.jpg vào public/images/hero/ hoặc ảnh cưới vào public/images/gallery/"
                  />
                )}
              </motion.div>

              {/* Bottom Glass Ribbon inside Arch */}
              <div className="absolute inset-x-4 bottom-4 rounded-2xl border border-[#F0C2A8]/35 bg-[#0B112B]/85 px-4 py-2.5 backdrop-blur-md">
                <p className="font-script text-xl text-rose-deep">
                  We&apos;re getting married
                </p>
                <p className="mt-0.5 text-[11px] leading-relaxed tracking-[0.16em] text-ink-soft uppercase">
                  {t.ribbonLine1}
                  <br className="sm:hidden" /> {t.ribbonLine2}
                </p>
              </div>
            </div>
          </TiltFoilCard>
        </motion.div>

        {/* Live Animated Countdown */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.4 }}
          className="mt-10 w-full max-w-md"
        >
          <p className="mb-3 text-xs font-medium tracking-[0.2em] text-ink-soft uppercase">
            {localizedCountdownLabel}
          </p>
          <div className="grid grid-cols-4 gap-2.5 sm:gap-3.5">
            {countdownUnits.map((unit) => (
              <div
                key={unit.label}
                className="glass-card flex flex-col items-center justify-center rounded-2xl py-3.5 sm:py-4"
              >
                <motion.span
                  key={unit.value}
                  initial={{ y: -6, opacity: 0.5 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ duration: 0.25 }}
                  className="font-serif text-2xl font-semibold text-ink sm:text-3xl"
                >
                  {unit.value}
                </motion.span>
                <span className="mt-0.5 text-[11px] font-medium text-ink-soft">
                  {unit.label}
                </span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Quick CTA Actions */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.5 }}
          className="mt-8 flex flex-wrap items-center justify-center gap-3"
        >
          <a
            href="#rsvp"
            className="btn-shimmer inline-flex items-center gap-2 rounded-full bg-rose-deep px-6 py-3 text-sm font-semibold text-cream shadow-[0_0_26px_-6px_rgba(240,194,168,0.65)] transition hover:bg-[#f7d0ba]"
          >
            <Heart className="h-4 w-4 fill-cream/80" />
            <span>{t.ctaRsvp}</span>
          </a>
          <a
            href="#guestbook"
            className="inline-flex items-center gap-2 rounded-full border border-rose-main/40 bg-cream/90 px-6 py-3 text-sm font-medium text-rose-deep transition hover:bg-blush"
          >
            <span>{t.ctaWish}</span>
          </a>
        </motion.div>

        {/* Animated Scroll Hint */}
        <motion.a
          href="#events"
          aria-label={t.scrollDown}
          animate={{ y: [0, 7, 0] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
          className="mt-10 inline-flex flex-col items-center gap-1 text-xs text-ink-muted transition hover:text-rose-deep"
        >
          <span>{t.scrollDown}</span>
          <ChevronDown className="h-4 w-4" />
        </motion.a>
      </div>
    </section>
  );
}
