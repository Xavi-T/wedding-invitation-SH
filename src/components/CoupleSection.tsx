"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { Heart, RotateCw } from "lucide-react";
import { weddingConfig, type FamilyInfo } from "@/config/wedding";
import { getLocalizedFamily, UI_TEXT, useLocale } from "@/lib/i18n";
import { PastelPhotoPlaceholder, SectionHeading } from "./BotanicalDecor";

interface CoupleSectionProps {
  groomPhoto: string | null;
  bridePhoto: string | null;
}

function CoupleFlipCard({
  family,
  photo,
  badgeClass,
  delay = 0,
}: {
  family: FamilyInfo;
  photo: string | null;
  badgeClass: string;
  delay?: number;
}) {
  const [flipped, setFlipped] = useState(false);
  const { locale } = useLocale();
  const t = UI_TEXT[locale].couple;
  const loc = getLocalizedFamily(family.side, locale);

  return (
    <motion.div
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
      style={{ perspective: 1200 }}
      className="h-full"
    >
      <motion.div
        animate={{ rotateY: flipped ? 180 : 0 }}
        transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
        style={{ transformStyle: "preserve-3d" }}
        onClick={() => setFlipped((prev) => !prev)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setFlipped((prev) => !prev);
          }
        }}
        aria-label={`Lật thẻ 3D xem ảnh ${family.roleLabel} ${family.fullName}`}
        className="relative grid w-full cursor-pointer"
      >
        {/* Front Face (Grid-stacked so card auto-sizes & never overlaps on mobile) */}
        <article
          style={{
            backfaceVisibility: "hidden",
            WebkitBackfaceVisibility: "hidden",
          }}
          className="glass-card group col-start-1 row-start-1 flex flex-col items-center justify-between rounded-3xl p-5 text-center sm:p-8"
        >
          <div className="flex w-full flex-col items-center">
            <span
              className={`rounded-full px-3.5 py-1 text-[11px] font-semibold tracking-[0.2em] uppercase ${badgeClass}`}
            >
              {loc.label}
            </span>

            <div className="mt-4 w-40 overflow-hidden rounded-full border-2 border-rose-light/80 p-1.5 shadow-sm transition-transform duration-500 group-hover:scale-[1.03] sm:w-44">
              <div className="aspect-square overflow-hidden rounded-full">
                {photo ? (
                  <img
                    src={photo}
                    alt={`${loc.roleLabel} ${loc.fullName}`}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover object-top"
                  />
                ) : (
                  <PastelPhotoPlaceholder
                    aspectClass="aspect-square"
                    label={loc.personName}
                    sublabel={`${family.side}.jpg`}
                  />
                )}
              </div>
            </div>

            <p className="mt-4 font-script text-2xl text-rose-deep">
              {loc.roleLabel}
            </p>
            <h3 className="font-serif text-2xl font-semibold text-ink sm:text-[26px]">
              {loc.fullName}
            </h3>

            <div className="mt-4 w-full rounded-2xl bg-blush/65 px-4 py-3 text-sm">
              <p className="text-[11px] tracking-[0.18em] text-ink-muted uppercase">
                {t.parentsLabel}
              </p>
              <p className="mt-1 font-medium text-ink">{loc.fatherName}</p>
              <p className="font-medium text-ink">{loc.motherName}</p>
            </div>
          </div>

          <span className="mt-5 inline-flex items-center gap-1.5 rounded-full border border-rose-main/30 bg-cream/90 px-3.5 py-1.5 text-[11px] font-medium text-rose-deep shadow-2xs transition group-hover:bg-blush">
            <RotateCw className="h-3 w-3" />
            <span>{t.tapToFlip}</span>
          </span>
        </article>

        {/* Back Face (180° 3D Flipped — Full Mirrored Reflection Portrait + Minimal Thank You) */}
        <article
          style={{
            backfaceVisibility: "hidden",
            WebkitBackfaceVisibility: "hidden",
            transform: "rotateY(180deg)",
          }}
          className="relative col-start-1 row-start-1 flex min-h-[420px] flex-col justify-between overflow-hidden rounded-3xl border border-rose-deep/45 bg-[#0D1433] p-5 text-center shadow-[0_24px_55px_-20px_rgba(2,5,20,0.92)] sm:p-7"
        >
          {/* Full-Bleed Mirrored Portrait Reflection */}
          {photo && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 overflow-hidden"
            >
              <img
                src={photo}
                alt=""
                loading="lazy"
                decoding="async"
                className="h-full w-full -scale-x-100 object-cover object-top"
              />
              {/* Subtle top vignette + rich bottom scrim for crisp typography */}
              <div className="absolute inset-0 bg-gradient-to-b from-[#090E23]/45 via-transparent via-40% to-[#090E23]/95" />
            </div>
          )}

          {/* Top Minimal Header */}
          <div className="relative z-10 flex items-center justify-between gap-2">
            <span className="rounded-full border border-[#F0C2A8]/40 bg-[#090E23]/65 px-3 py-1 text-[10px] font-semibold tracking-[0.2em] text-rose-deep uppercase backdrop-blur-xs">
              {loc.label}
            </span>
            <span className="rounded-full border border-[#F0C2A8]/30 bg-[#090E23]/65 px-3 py-1 font-serif text-[11px] tracking-[0.16em] text-ink/90 backdrop-blur-xs">
              17 . 01 . 2027
            </span>
          </div>

          {/* Bottom Minimal Dignified Thank You */}
          <div className="relative z-10 mt-auto pt-32">
            <p className="font-script text-2xl text-rose-deep drop-shadow-xs">
              {loc.roleLabel}
            </p>
            <h4 className="font-serif text-2xl font-semibold text-ink drop-shadow-xs">
              {loc.fullName}
            </h4>
            <p className="mx-auto mt-2 max-w-[260px] text-xs leading-relaxed text-ink/90">
              {t.backThankYou(loc.label)}
            </p>

            <div className="mt-4">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-main/45 bg-[#090E23]/75 px-3.5 py-1.5 text-[11px] font-medium text-rose-deep backdrop-blur-xs">
                <RotateCw className="h-3 w-3" />
                <span>{t.tapToFlipBack}</span>
              </span>
            </div>
          </div>
        </article>
      </motion.div>
    </motion.div>
  );
}

export function CoupleSection({ groomPhoto, bridePhoto }: CoupleSectionProps) {
  const { groom, bride } = weddingConfig.families;
  const { locale } = useLocale();
  const t = UI_TEXT[locale].couple;

  return (
    <section id="couple" className="relative px-4 py-14 sm:py-20">
      <div className="mx-auto max-w-4xl">
        <SectionHeading
          script="Our Families"
          title={t.title}
          subtitle={t.opening}
        />

        <div className="relative grid gap-6 md:grid-cols-2 md:gap-10">
          {/* Center Animated Heart Badge on Desktop */}
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            whileInView={{ scale: 1, opacity: 1 }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{ type: "spring", stiffness: 220, damping: 18, delay: 0.25 }}
            className="pointer-events-none absolute top-1/2 left-1/2 z-20 hidden h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-rose-light bg-cream shadow-md md:flex"
          >
            <Heart className="h-5 w-5 fill-rose-main/80 text-rose-deep" />
          </motion.div>

          <CoupleFlipCard
            family={groom}
            photo={groomPhoto}
            badgeClass="border border-sage-main/30 bg-sage-soft text-[#9CE0CD]"
          />

          <CoupleFlipCard
            family={bride}
            photo={bridePhoto}
            badgeClass="border border-rose-deep/30 bg-blush-deep text-rose-deep"
            delay={0.08}
          />
        </div>
      </div>
    </section>
  );
}
