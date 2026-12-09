"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useSpring, useTransform } from "motion/react";
import { CalendarHeart, ChevronDown, Heart, Sparkles } from "lucide-react";
import { weddingConfig, type ResolvedInvitation } from "@/config/wedding";
import { PastelPhotoPlaceholder } from "./BotanicalDecor";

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

  const coverSrc = heroCover || fallbackPhoto;
  const slot = invitation.spotlightSlot;

  const countdownUnits = [
    {
      label: "Ngày",
      value: timeLeft ? String(timeLeft.days).padStart(2, "0") : "--",
    },
    {
      label: "Giờ",
      value: timeLeft ? String(timeLeft.hours).padStart(2, "0") : "--",
    },
    {
      label: "Phút",
      value: timeLeft ? String(timeLeft.minutes).padStart(2, "0") : "--",
    },
    {
      label: "Giây",
      value: timeLeft ? String(timeLeft.seconds).padStart(2, "0") : "--",
    },
  ];

  return (
    <section
      ref={sectionRef}
      id="hero"
      className="relative overflow-hidden px-4 pt-12 pb-16 sm:pt-16 sm:pb-24"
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
            initial={{ opacity: 0, y: 12, filter: "blur(6px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ duration: 0.75 }}
            className="inline-flex items-center gap-2 rounded-full border border-rose-main/25 bg-cream/85 px-4 py-1.5 text-[11px] font-medium tracking-[0.26em] text-rose-deep uppercase shadow-xs"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>{weddingConfig.couple.tagline}</span>
          </motion.span>

          {/* Personalized Guest Greeting */}
          {invitation.guestName && (
            <motion.div
              initial={{ opacity: 0, y: 16, filter: "blur(6px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ duration: 0.75, delay: 0.1 }}
              className="mt-5 rounded-2xl border border-rose-light/80 bg-blush/80 px-5 py-2.5 text-sm text-ink shadow-xs"
            >
              Trân trọng kính mời{" "}
              <span className="font-semibold text-rose-deep">
                {invitation.guestName}
              </span>
            </motion.div>
          )}

          {/* Masked Blur-to-Focus Couple Names */}
          <motion.h1
            initial={{ opacity: 0, y: 24, filter: "blur(10px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ duration: 0.9, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="mt-5 font-serif text-5xl font-semibold tracking-tight text-ink sm:text-6xl md:text-7xl"
          >
            <span>{weddingConfig.couple.groomName}</span>
            <span className="mx-3 inline-block font-script text-4xl font-normal text-rose-main sm:mx-4 sm:text-6xl">
              &amp;
            </span>
            <span>{weddingConfig.couple.brideName}</span>
          </motion.h1>

          {/* Date & Invited Slot Pill */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.28 }}
            className="mt-4 flex flex-wrap items-center justify-center gap-2 text-sm text-ink-soft"
          >
            <span className="font-serif text-lg tracking-[0.22em] text-ink">
              {weddingConfig.couple.officialDateText}
            </span>
            {slot && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-sage-soft px-3.5 py-1 text-xs font-medium text-[#4F705B]">
                <CalendarHeart className="h-3.5 w-3.5" />
                <span>
                  Lịch mời của bạn: {slot.timeText} • {slot.weekday},{" "}
                  {slot.dateText}
                </span>
              </span>
            )}
          </motion.div>
        </motion.div>

        {/* Signature Korean Arch Portrait with Scroll-Linked Parallax */}
        <motion.div
          initial={{ opacity: 0, y: 34, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.95, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
          className="relative mt-8 w-full max-w-[330px] sm:mt-10 sm:max-w-[370px]"
        >
          {/* Decorative Double Arch Border */}
          <div className="arch-frame pointer-events-none absolute -inset-3 border border-rose-main/30" />
          <div className="arch-frame pointer-events-none absolute -inset-1.5 border border-cream/90" />

          <div className="arch-frame relative overflow-hidden bg-blush shadow-[0_24px_60px_-24px_rgba(184,111,124,0.45)]">
            <motion.div style={{ y: photoY, scale: photoScale }}>
              {coverSrc ? (
                <img
                  src={coverSrc}
                  alt={`Ảnh cưới ${weddingConfig.couple.displayTitle}`}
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
            <div className="absolute inset-x-4 bottom-4 rounded-2xl border border-white/60 bg-cream/80 px-4 py-2.5 backdrop-blur-md">
              <p className="font-script text-xl text-rose-deep">
                Forever begins today
              </p>
              <p className="text-[11px] tracking-[0.18em] text-ink-soft uppercase">
                {weddingConfig.couple.officialDateFull}
              </p>
            </div>
          </div>
        </motion.div>

        {/* Live Animated Countdown */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.4 }}
          className="mt-10 w-full max-w-md"
        >
          <p className="mb-3 text-xs font-medium tracking-[0.2em] text-ink-soft uppercase">
            {invitation.countdownLabel}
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
            className="btn-shimmer inline-flex items-center gap-2 rounded-full bg-rose-deep px-6 py-3 text-sm font-medium text-cream shadow-[0_12px_28px_-10px_rgba(184,111,124,0.75)] transition hover:bg-[#a9616e]"
          >
            <Heart className="h-4 w-4 fill-cream/80" />
            <span>Xác Nhận Tham Dự</span>
          </a>
          <a
            href="#guestbook"
            className="inline-flex items-center gap-2 rounded-full border border-rose-main/40 bg-cream/90 px-6 py-3 text-sm font-medium text-rose-deep transition hover:bg-blush"
          >
            <span>Gửi Lời Chúc Mừng</span>
          </a>
        </motion.div>

        {/* Animated Scroll Hint */}
        <motion.a
          href="#couple"
          aria-label="Cuộn xuống xem thêm"
          animate={{ y: [0, 7, 0] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
          className="mt-10 inline-flex flex-col items-center gap-1 text-xs text-ink-muted transition hover:text-rose-deep"
        >
          <span>Cuộn xuống</span>
          <ChevronDown className="h-4 w-4" />
        </motion.a>
      </div>
    </section>
  );
}
