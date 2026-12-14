"use client";

import { motion } from "motion/react";
import { Heart } from "lucide-react";
import { weddingConfig } from "@/config/wedding";
import { PastelPhotoPlaceholder, SectionHeading } from "./BotanicalDecor";

interface CoupleSectionProps {
  groomPhoto: string | null;
  bridePhoto: string | null;
}

export function CoupleSection({ groomPhoto, bridePhoto }: CoupleSectionProps) {
  const { groom, bride } = weddingConfig.families;

  return (
    <section id="couple" className="relative px-4 py-16 sm:py-24">
      <div className="mx-auto max-w-4xl">
        <SectionHeading
          script="Our Families"
          title="Cô Dâu & Chú Rể"
          subtitle={weddingConfig.couple.invitationOpening}
        />

        {/* Two Families Cards */}
        <div className="relative grid gap-6 md:grid-cols-2 md:gap-10">
          {/* Center Animated Heart Badge on Desktop */}
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            whileInView={{ scale: 1, opacity: 1 }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{ type: "spring", stiffness: 220, damping: 18, delay: 0.25 }}
            className="pointer-events-none absolute top-1/2 left-1/2 z-10 hidden h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-rose-light bg-cream shadow-md md:flex"
          >
            <Heart className="h-5 w-5 fill-rose-main/80 text-rose-deep" />
          </motion.div>

          {/* Groom / Nhà Trai */}
          <motion.article
            initial={{ opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="glass-card group flex flex-col items-center rounded-3xl p-5 text-center sm:p-8"
          >
            <span className="rounded-full bg-sage-soft px-3.5 py-1 text-[11px] font-semibold tracking-[0.2em] text-[#4E6E5A] uppercase">
              {groom.label}
            </span>

            <div className="mt-5 w-44 overflow-hidden rounded-full border-2 border-rose-light/80 p-1.5 shadow-sm transition-transform duration-500 group-hover:scale-[1.03] sm:w-48">
              <div className="aspect-square overflow-hidden rounded-full">
                {groomPhoto ? (
                  <img
                    src={groomPhoto}
                    alt={`Chú rể ${groom.personName}`}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover object-top"
                  />
                ) : (
                  <PastelPhotoPlaceholder
                    aspectClass="aspect-square"
                    label={groom.personName}
                    sublabel="groom.jpg"
                  />
                )}
              </div>
            </div>

            <p className="mt-5 font-script text-2xl text-rose-deep">
              {groom.roleLabel}
            </p>
            <h3 className="font-serif text-3xl font-semibold text-ink">
              {groom.personName}
            </h3>

            <div className="mt-4 w-full rounded-2xl bg-blush/65 px-4 py-3 text-sm">
              <p className="text-[11px] tracking-[0.18em] text-ink-muted uppercase">
                Con Ông &amp; Bà
              </p>
              <p className="mt-1 font-medium text-ink">{groom.fatherName}</p>
              <p className="font-medium text-ink">{groom.motherName}</p>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-ink-soft">
              {groom.shortBio}
            </p>
          </motion.article>

          {/* Bride / Nhà Gái */}
          <motion.article
            initial={{ opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.7, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="glass-card group flex flex-col items-center rounded-3xl p-5 text-center sm:p-8"
          >
            <span className="rounded-full bg-blush-deep px-3.5 py-1 text-[11px] font-semibold tracking-[0.2em] text-rose-deep uppercase">
              {bride.label}
            </span>

            <div className="mt-5 w-44 overflow-hidden rounded-full border-2 border-rose-light/80 p-1.5 shadow-sm transition-transform duration-500 group-hover:scale-[1.03] sm:w-48">
              <div className="aspect-square overflow-hidden rounded-full">
                {bridePhoto ? (
                  <img
                    src={bridePhoto}
                    alt={`Cô dâu ${bride.personName}`}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover object-top"
                  />
                ) : (
                  <PastelPhotoPlaceholder
                    aspectClass="aspect-square"
                    label={bride.personName}
                    sublabel="bride.jpg"
                  />
                )}
              </div>
            </div>

            <p className="mt-5 font-script text-2xl text-rose-deep">
              {bride.roleLabel}
            </p>
            <h3 className="font-serif text-3xl font-semibold text-ink">
              {bride.personName}
            </h3>

            <div className="mt-4 w-full rounded-2xl bg-blush/65 px-4 py-3 text-sm">
              <p className="text-[11px] tracking-[0.18em] text-ink-muted uppercase">
                Con Ông &amp; Bà
              </p>
              <p className="mt-1 font-medium text-ink">{bride.fatherName}</p>
              <p className="font-medium text-ink">{bride.motherName}</p>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-ink-soft">
              {bride.shortBio}
            </p>
          </motion.article>
        </div>
      </div>
    </section>
  );
}
