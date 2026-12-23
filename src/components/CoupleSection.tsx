"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { Heart, RotateCw, Sparkles } from "lucide-react";
import { weddingConfig, type FamilyInfo } from "@/config/wedding";
import { PastelPhotoPlaceholder, SectionHeading } from "./BotanicalDecor";

interface CoupleSectionProps {
  groomPhoto: string | null;
  bridePhoto: string | null;
}

const FUN_FACTS: Record<"groom" | "bride", { label: string; value: string }[]> = {
  groom: [
    {
      label: "Kỷ lục yêu xa",
      value: "Đủ 52 cuối tuần đi xe buýt 202 về Hải Dương suốt năm 2025",
    },
    {
      label: "Lần đi dỗ đáng nhớ",
      value: "Dậy từ lúc trời còn tối om, đạp xe ra ga Hà Nội bắt tàu về Hải Phòng",
    },
    {
      label: "Bắt đầu từ đâu",
      value: "Tiệm bánh mì nhà Xuân — chiều 29 Tết 2023",
    },
    {
      label: "Màn chốt đơn",
      value: "Đi lặn biển ở Nha Trang xong tranh thủ cầu hôn luôn dưới nước (09/2026)",
    },
  ],
  bride: [
    {
      label: "Câu nói mở màn",
      value: '"Nhưng t không sản xuất chương trình kết bạn bốn phương nhé"',
    },
    {
      label: "Học tập & công việc",
      value: "Tốt nghiệp Đại học Y Dược Hải Phòng, cô bác sĩ trẻ hay trực quên ăn",
    },
    {
      label: "Món quà đầu tiên",
      value: "Chiếc vòng đôi nhận được sau buổi xem phim ở AEON Lê Chân",
    },
    {
      label: "Từ 17/01/2027",
      value: "Chính thức hết cảnh cuối tuần mới được gặp nhau",
    },
  ],
};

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
  const facts = FUN_FACTS[family.side];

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
        aria-label={`Lật thẻ 3D xem thêm về ${family.roleLabel} ${family.personName}`}
        className="relative min-h-[470px] w-full cursor-pointer sm:min-h-[500px]"
      >
        {/* Front Face */}
        <article
          style={{ backfaceVisibility: "hidden" }}
          className="glass-card group absolute inset-0 flex flex-col items-center justify-between rounded-3xl p-5 text-center sm:p-8"
        >
          <div className="flex w-full flex-col items-center">
            <span
              className={`rounded-full px-3.5 py-1 text-[11px] font-semibold tracking-[0.2em] uppercase ${badgeClass}`}
            >
              {family.label}
            </span>

            <div className="mt-4 w-40 overflow-hidden rounded-full border-2 border-rose-light/80 p-1.5 shadow-sm transition-transform duration-500 group-hover:scale-[1.03] sm:w-44">
              <div className="aspect-square overflow-hidden rounded-full">
                {photo ? (
                  <img
                    src={photo}
                    alt={`${family.roleLabel} ${family.personName}`}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover object-top"
                  />
                ) : (
                  <PastelPhotoPlaceholder
                    aspectClass="aspect-square"
                    label={family.personName}
                    sublabel={`${family.side}.jpg`}
                  />
                )}
              </div>
            </div>

            <p className="mt-4 font-script text-2xl text-rose-deep">
              {family.roleLabel}
            </p>
            <h3 className="font-serif text-2xl font-semibold text-ink sm:text-[26px]">
              {family.fullName}
            </h3>

            <div className="mt-3.5 w-full rounded-2xl bg-blush/65 px-4 py-2.5 text-sm">
              <p className="text-[11px] tracking-[0.18em] text-ink-muted uppercase">
                Con Ông &amp; Bà
              </p>
              <p className="mt-1 font-medium text-ink">{family.fatherName}</p>
              <p className="font-medium text-ink">{family.motherName}</p>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-ink-soft sm:text-sm">
              {family.shortBio}
            </p>
          </div>

          <span className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-rose-main/30 bg-cream/90 px-3.5 py-1.5 text-[11px] font-medium text-rose-deep shadow-2xs transition group-hover:bg-blush">
            <RotateCw className="h-3 w-3" />
            <span>Chạm để xem thêm vài điều vui</span>
          </span>
        </article>

        {/* Back Face (180° 3D Flipped) */}
        <article
          style={{
            backfaceVisibility: "hidden",
            transform: "rotateY(180deg)",
          }}
          className="absolute inset-0 flex flex-col justify-between rounded-3xl border border-rose-deep/35 bg-gradient-to-br from-[#121A3D] via-[#1B224C] to-[#13293D] p-6 text-left shadow-[0_24px_55px_-20px_rgba(2,5,20,0.92)] sm:p-8"
        >
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-deep px-3 py-1 text-[11px] font-medium text-cream">
                <Sparkles className="h-3 w-3" />
                <span>Vài nét về {family.personName}</span>
              </span>
              <span className="font-script text-xl text-rose-deep">
                {family.roleLabel}
              </span>
            </div>

            <div className="mt-5 space-y-3">
              {facts.map((fact) => (
                <div
                  key={fact.label}
                  className="rounded-2xl border border-rose-light/70 bg-cream/90 px-4 py-3"
                >
                  <p className="text-[11px] font-semibold tracking-wider text-rose-deep uppercase">
                    {fact.label}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-ink sm:text-sm">
                    {fact.value}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-main/35 bg-cream px-4 py-1.5 text-[11px] font-medium text-rose-deep">
              <RotateCw className="h-3 w-3" />
              <span>Chạm để lật lại mặt trước</span>
            </span>
          </div>
        </article>
      </motion.div>
    </motion.div>
  );
}

export function CoupleSection({ groomPhoto, bridePhoto }: CoupleSectionProps) {
  const { groom, bride } = weddingConfig.families;

  return (
    <section id="couple" className="relative px-4 py-14 sm:py-20">
      <div className="mx-auto max-w-4xl">
        <SectionHeading
          script="Our Families"
          title="Cô Dâu & Chú Rể"
          subtitle={weddingConfig.couple.invitationOpening}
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
