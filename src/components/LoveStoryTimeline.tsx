"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useScroll, useSpring } from "motion/react";
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  Expand,
  Heart,
  Images,
  Sparkles,
  X,
} from "lucide-react";
import { weddingConfig, type StoryMilestone } from "@/config/wedding";
import type { StoryMediaAsset } from "@/lib/media";
import { SectionHeading } from "./BotanicalDecor";

interface LoveStoryTimelineProps {
  storyImageMap?: Record<string, StoryMediaAsset>;
}

interface ResolvedStoryImage {
  configuredPath: string;
  src: string | null;
  thumbSrc: string | null;
  width: number;
  height: number;
  filenameLabel: string;
  caption: string;
}

interface StoryLightboxState {
  milestoneTitle: string;
  milestoneDate: string;
  images: { src: string; alt: string; caption: string }[];
  index: number;
}

function normalizeKey(value: string): string {
  return value.normalize("NFC").toLowerCase();
}

function getFilenameFromPath(rawPath: string): string {
  const parts = rawPath.split("/");
  return parts[parts.length - 1] || rawPath;
}

function defaultCaptionFromFilename(filename: string): string {
  const name = filename.replace(/\.[^.]+$/, "").trim();
  if (!name) return "";
  return name.charAt(0).toUpperCase() + name.slice(1);
}

function resolveMilestoneImages(
  milestone: StoryMilestone,
  storyImageMap?: Record<string, StoryMediaAsset>
): ResolvedStoryImage[] {
  return milestone.images.map((configuredPath, idx) => {
    const filename = getFilenameFromPath(configuredPath);
    const baseKey = normalizeKey(filename.replace(/\.[^.]+$/, ""));
    const fullKey = normalizeKey(configuredPath);
    const asset = storyImageMap?.[fullKey] ?? storyImageMap?.[baseKey] ?? null;

    const caption =
      milestone.imageCaptions?.[idx] || defaultCaptionFromFilename(filename);

    return {
      configuredPath,
      src: asset?.src ?? null,
      thumbSrc: asset?.thumbSrc ?? asset?.src ?? null,
      width: asset?.width ?? 800,
      height: asset?.height ?? 1000,
      filenameLabel: filename,
      caption,
    };
  });
}

function StoryPhotoSlot({
  item,
  alt,
  aspectClass,
  fit = "cover",
  compact = false,
  extraCount = 0,
  onOpen,
}: {
  item: ResolvedStoryImage;
  alt: string;
  aspectClass: string;
  fit?: "cover" | "contain";
  compact?: boolean;
  extraCount?: number;
  onOpen?: () => void;
}) {
  if (item.thumbSrc) {
    return (
      <button
        type="button"
        onClick={onOpen}
        className={`group relative block w-full overflow-hidden rounded-xl bg-[#FAF4F5] ${aspectClass}`}
      >
        <img
          src={item.thumbSrc}
          alt={alt}
          width={item.width}
          height={item.height}
          loading="lazy"
          decoding="async"
          className={`h-full w-full transition-transform duration-500 group-hover:scale-105 ${
            fit === "contain"
              ? "object-contain p-1"
              : "object-cover object-center"
          }`}
        />

        {extraCount > 0 ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#322427]/55 text-cream backdrop-blur-[1.5px] transition-colors group-hover:bg-[#322427]/65">
            <span className="font-serif text-2xl font-semibold sm:text-3xl">
              +{extraCount}
            </span>
            <span className="mt-0.5 text-[11px] font-medium tracking-wide">
              Xem thêm ảnh
            </span>
          </div>
        ) : (
          <span className="absolute right-2 bottom-2 flex h-7 w-7 items-center justify-center rounded-full bg-cream/85 text-rose-deep opacity-0 shadow-xs transition-opacity duration-200 group-hover:opacity-100">
            <Expand className="h-3.5 w-3.5" />
          </span>
        )}
      </button>
    );
  }

  return (
    <div
      className={`relative flex w-full flex-col items-center justify-center overflow-hidden rounded-xl border border-dashed border-rose-main/35 bg-gradient-to-br from-[#FDF1F3] via-[#FFF9F6] to-[#EDF4EF] p-3 text-center ${aspectClass}`}
    >
      <span
        className={`relative flex items-center justify-center rounded-full bg-cream/85 text-rose-main shadow-xs ${
          compact ? "h-8 w-8" : "h-10 w-10"
        }`}
      >
        <Camera className={compact ? "h-3.5 w-3.5" : "h-4 w-4"} />
      </span>
      <p
        className={`relative mt-2 font-serif font-medium text-ink/80 ${
          compact ? "text-xs" : "text-sm"
        }`}
      >
        Đang chờ ảnh kỷ niệm
      </p>
      <code className="relative mt-1 max-w-full truncate rounded-full bg-cream/85 px-2 py-0.5 text-[10px] text-rose-deep">
        {item.filenameLabel}
      </code>
    </div>
  );
}

function MilestonePhotoCollage({
  milestone,
  resolvedImages,
  isEven,
  onOpenLightbox,
}: {
  milestone: StoryMilestone;
  resolvedImages: ResolvedStoryImage[];
  isEven: boolean;
  onOpenLightbox: (clickedIndex: number) => void;
}) {
  const count = resolvedImages.length;

  // Layout 1: 1 ảnh đơn
  if (count <= 1) {
    const single = resolvedImages[0];
    return (
      <motion.div
        initial={{ opacity: 0, y: 20, rotate: isEven ? -1.6 : 1.6 }}
        whileInView={{ opacity: 1, y: 0, rotate: isEven ? -0.9 : 0.9 }}
        whileHover={{ rotate: 0, y: -3 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="relative mx-auto w-full max-w-[360px]"
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-2.5 left-1/2 z-10 h-5 w-16 -translate-x-1/2 -rotate-2 rounded-xs bg-rose-light/70 shadow-2xs"
        />
        <div className="rounded-2xl border border-rose-light/80 bg-white p-2.5 pb-3.5 shadow-[0_18px_40px_-22px_rgba(184,111,124,0.38)] sm:p-3 sm:pb-4">
          {single && (
            <StoryPhotoSlot
              item={single}
              alt={single.caption}
              aspectClass="aspect-[4/3]"
              onOpen={() => onOpenLightbox(0)}
            />
          )}
          <p className="mt-2.5 text-center font-script text-xl text-rose-deep">
            {milestone.date}
          </p>
        </div>
      </motion.div>
    );
  }

  // Layout 2: 2 ảnh (tự thích ứng ngang cho ảnh tin nhắn Chương 01, dọc cho ảnh chân dung)
  if (count === 2) {
    const bothLandscape = resolvedImages.every((img) => img.width >= img.height);
    return (
      <div className="mx-auto grid max-w-[420px] grid-cols-2 items-start gap-2.5 sm:gap-3.5">
        {resolvedImages.map((img, idx) => (
          <motion.div
            key={img.configuredPath}
            initial={{
              opacity: 0,
              y: 20,
              rotate: idx === 0 ? -2.2 : 2.2,
            }}
            whileInView={{
              opacity: 1,
              y: idx === 1 ? 12 : 0,
              rotate: idx === 0 ? -1.4 : 1.4,
            }}
            whileHover={{ rotate: 0, y: idx === 1 ? 8 : -4 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{
              duration: 0.6,
              delay: idx * 0.08,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="rounded-2xl border border-rose-light/80 bg-white p-2 pb-3 shadow-[0_16px_36px_-20px_rgba(184,111,124,0.38)] sm:p-2.5 sm:pb-3.5"
          >
            <StoryPhotoSlot
              item={img}
              alt={img.caption}
              aspectClass={bothLandscape ? "aspect-[4/3]" : "aspect-[4/5]"}
              fit={bothLandscape ? "contain" : "cover"}
              compact
              onOpen={() => onOpenLightbox(idx)}
            />
            <p className="mt-2 line-clamp-1 text-center font-serif text-[11px] italic text-ink-soft">
              {img.caption}
            </p>
          </motion.div>
        ))}
      </div>
    );
  }

  // Layout 3+: 3 ảnh tiêu biểu trong khung Scrapbook Bento + nút xem toàn bộ bộ sưu tập mốc đó
  const [firstImg, secondImg, thirdImg] = resolvedImages.slice(0, 3);
  const extraCount = Math.max(0, count - 3);
  const isFirstLandscape = firstImg.width >= firstImg.height;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, rotate: isEven ? -1.2 : 1.2 }}
      whileInView={{ opacity: 1, y: 0, rotate: isEven ? -0.6 : 0.6 }}
      whileHover={{ rotate: 0, y: -3 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="relative mx-auto w-full max-w-[420px]"
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-2.5 left-1/2 z-10 h-5 w-20 -translate-x-1/2 rotate-1 rounded-xs bg-sage-soft/90 shadow-2xs"
      />
      <div className="rounded-2xl border border-rose-light/80 bg-white p-2.5 pb-3.5 shadow-[0_18px_40px_-22px_rgba(184,111,124,0.4)] sm:p-3 sm:pb-4">
        {isFirstLandscape ? (
          /* Bento ngang: 1 ảnh ngang nổi bật trên (VD: Cầu hôn dưới biển / Ảnh cưới) + 2 ảnh vuông dưới */
          <div className="grid grid-cols-2 gap-2">
            <div className="col-span-2">
              <StoryPhotoSlot
                item={firstImg}
                alt={firstImg.caption}
                aspectClass="aspect-[16/10]"
                onOpen={() => onOpenLightbox(0)}
              />
            </div>
            <StoryPhotoSlot
              item={secondImg}
              alt={secondImg.caption}
              aspectClass="aspect-square"
              compact
              onOpen={() => onOpenLightbox(1)}
            />
            <StoryPhotoSlot
              item={thirdImg}
              alt={thirdImg.caption}
              aspectClass="aspect-square"
              compact
              extraCount={extraCount}
              onOpen={() => onOpenLightbox(2)}
            />
          </div>
        ) : (
          /* Bento dọc: 1 ảnh dọc lớn bên trái + 2 ảnh xếp chồng bên phải (tối ưu cho ảnh điện thoại dọc) */
          <div className="grid grid-cols-2 gap-2">
            <div className="row-span-2">
              <StoryPhotoSlot
                item={firstImg}
                alt={firstImg.caption}
                aspectClass="h-full min-h-[220px]"
                onOpen={() => onOpenLightbox(0)}
              />
            </div>
            <StoryPhotoSlot
              item={secondImg}
              alt={secondImg.caption}
              aspectClass="aspect-square"
              compact
              onOpen={() => onOpenLightbox(1)}
            />
            <StoryPhotoSlot
              item={thirdImg}
              alt={thirdImg.caption}
              aspectClass="aspect-square"
              compact
              extraCount={extraCount}
              onOpen={() => onOpenLightbox(2)}
            />
          </div>
        )}

        <div className="mt-2.5 flex items-center justify-between gap-2 px-1">
          <span className="font-script text-lg text-rose-deep sm:text-xl">
            {milestone.date}
          </span>
          <button
            type="button"
            onClick={() => onOpenLightbox(0)}
            className="inline-flex items-center gap-1 rounded-full bg-blush px-2.5 py-1 text-[11px] font-medium text-rose-deep transition hover:bg-blush-deep"
          >
            <Images className="h-3 w-3" />
            <span>
              {extraCount > 0
                ? `Xem đủ ${count} ảnh kỷ niệm`
                : `${count} khoảnh khắc`}
            </span>
          </button>
        </div>
      </div>
    </motion.div>
  );
}

export function LoveStoryTimeline({ storyImageMap }: LoveStoryTimelineProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [lightbox, setLightbox] = useState<StoryLightboxState | null>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start 75%", "end 72%"],
  });

  const lineScale = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 24,
    restDelta: 0.001,
  });

  const closeLightbox = () => setLightbox(null);

  const showPrev = () => {
    setLightbox((prev) =>
      prev
        ? {
            ...prev,
            index: (prev.index - 1 + prev.images.length) % prev.images.length,
          }
        : null
    );
  };

  const showNext = () => {
    setLightbox((prev) =>
      prev
        ? { ...prev, index: (prev.index + 1) % prev.images.length }
        : null
    );
  };

  useEffect(() => {
    if (!lightbox) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") showPrev();
      if (e.key === "ArrowRight") showNext();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [lightbox]);

  return (
    <section
      id="story"
      className="relative overflow-hidden bg-gradient-to-b from-cream via-blush/55 to-cream px-4 py-16 sm:py-24"
    >
      <div className="mx-auto max-w-5xl">
        <SectionHeading
          script="Our Love Story"
          title="Câu Chuyện Tình Yêu"
          subtitle="Một chút duyên lành từ chiều 29 Tết, vài trăm chuyến tàu xe ngược xuôi, và một cái gật đầu dưới lòng đại dương đưa chúng mình về chung một nhà."
        />

        <div ref={containerRef} className="relative mt-10">
          {/* Background Static Stem */}
          <div className="absolute top-3 bottom-3 left-3.5 w-px bg-rose-light/85 md:left-1/2 md:-translate-x-1/2" />

          {/* Scroll-Drawn Animated Rose Stem */}
          <motion.div
            style={{ scaleY: lineScale }}
            className="absolute top-3 bottom-3 left-3.5 w-[2px] origin-top bg-gradient-to-b from-rose-main via-rose-deep to-sage-main md:left-1/2 md:-translate-x-1/2"
          />

          <div className="space-y-14 md:space-y-20">
            {weddingConfig.loveStory.map((milestone, index) => {
              const isEven = index % 2 === 0;
              const resolvedImages = resolveMilestoneImages(
                milestone,
                storyImageMap
              );

              const handleOpenLightbox = (clickedIndex: number) => {
                const available: {
                  src: string;
                  alt: string;
                  caption: string;
                  origIdx: number;
                }[] = [];
                resolvedImages.forEach((img, idx) => {
                  if (img.src) {
                    available.push({
                      src: img.src,
                      alt: img.caption || `${milestone.title} — ảnh ${idx + 1}`,
                      caption: img.caption,
                      origIdx: idx,
                    });
                  }
                });
                if (available.length === 0) return;
                const mappedIdx = Math.max(
                  0,
                  available.findIndex((item) => item.origIdx === clickedIndex)
                );
                setLightbox({
                  milestoneTitle: milestone.title,
                  milestoneDate: milestone.date,
                  images: available.map(({ src, alt, caption }) => ({
                    src,
                    alt,
                    caption,
                  })),
                  index: mappedIdx,
                });
              };

              return (
                <div
                  key={milestone.id}
                  className="relative flex flex-col gap-5 pl-9 md:grid md:grid-cols-2 md:items-center md:gap-14 md:pl-0"
                >
                  {/* Milestone Heart Node */}
                  <motion.div
                    initial={{ scale: 0, opacity: 0 }}
                    whileInView={{ scale: 1, opacity: 1 }}
                    viewport={{ once: true, amount: 0.45 }}
                    transition={{ type: "spring", stiffness: 260, damping: 18 }}
                    className="absolute top-4 left-3.5 z-10 flex h-8 w-8 -translate-x-1/2 items-center justify-center rounded-full border-2 border-rose-main/70 bg-cream shadow-sm md:top-1/2 md:left-1/2 md:-translate-y-1/2"
                  >
                    <Heart className="h-3.5 w-3.5 fill-rose-main text-rose-deep" />
                  </motion.div>

                  {/* Multi-Photo Scrapbook Collage */}
                  <div
                    className={`${
                      isEven ? "md:order-1 md:pr-5" : "md:order-2 md:pl-5"
                    } ${resolvedImages.length === 2 ? "pb-3" : ""}`}
                  >
                    <MilestonePhotoCollage
                      milestone={milestone}
                      resolvedImages={resolvedImages}
                      isEven={isEven}
                      onOpenLightbox={handleOpenLightbox}
                    />
                  </div>

                  {/* Narrative Card */}
                  <motion.div
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.25 }}
                    transition={{ duration: 0.65, delay: 0.06 }}
                    className={`${
                      isEven
                        ? "md:order-2 md:pl-5 md:text-left"
                        : "md:order-1 md:pr-5 md:text-right"
                    }`}
                  >
                    <div className="glass-card rounded-3xl p-5 sm:p-7">
                      <div
                        className={`flex flex-wrap items-center gap-2 ${
                          isEven ? "md:justify-start" : "md:justify-end"
                        }`}
                      >
                        <span className="inline-flex items-center gap-1 rounded-full bg-blush-deep/85 px-3 py-1 text-[11px] font-semibold tracking-[0.16em] text-rose-deep uppercase">
                          <Sparkles className="h-3 w-3" />
                          <span>{milestone.tag}</span>
                        </span>
                        <span className="rounded-full bg-sage-soft px-3 py-1 text-xs font-semibold text-[#4E6E5A]">
                          {milestone.date}
                        </span>
                      </div>

                      <h3 className="mt-3 font-serif text-2xl leading-snug font-semibold text-ink sm:text-[26px]">
                        {milestone.title}
                      </h3>

                      <p className="mt-2.5 text-sm leading-relaxed text-ink-soft sm:text-[15px]">
                        {milestone.description}
                      </p>
                    </div>
                  </motion.div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Story Photo Lightbox with Handwritten Caption & Swipe */}
      <AnimatePresence>
        {lightbox && lightbox.images[lightbox.index] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeLightbox}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#281E20]/94 p-4 backdrop-blur-md"
          >
            <div
              className="absolute inset-x-0 top-0 flex items-center justify-between gap-3 px-4 py-4 text-cream sm:px-6"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="min-w-0">
                <p className="text-xs font-semibold text-rose-light">
                  {lightbox.milestoneDate} · {lightbox.index + 1}/
                  {lightbox.images.length}
                </p>
                <p className="truncate text-xs text-white/80">
                  {lightbox.milestoneTitle}
                </p>
              </div>
              <button
                type="button"
                onClick={closeLightbox}
                aria-label="Đóng xem ảnh"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/12 text-cream transition hover:bg-white/25"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {lightbox.images.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    showPrev();
                  }}
                  aria-label="Ảnh trước"
                  className="absolute left-3 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white/14 text-cream transition hover:bg-white/25 sm:left-6"
                >
                  <ChevronLeft className="h-6 w-6" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    showNext();
                  }}
                  aria-label="Ảnh tiếp theo"
                  className="absolute right-3 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white/14 text-cream transition hover:bg-white/25 sm:right-6"
                >
                  <ChevronRight className="h-6 w-6" />
                </button>
              </>
            )}

            <motion.div
              key={lightbox.images[lightbox.index].src}
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.25}
              onDragEnd={(_, info) => {
                if (info.offset.x < -55) showNext();
                else if (info.offset.x > 55) showPrev();
              }}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="flex max-h-[82dvh] max-w-[94vw] cursor-grab flex-col items-center active:cursor-grabbing"
            >
              <img
                src={lightbox.images[lightbox.index].src}
                alt={lightbox.images[lightbox.index].alt}
                decoding="async"
                className="max-h-[70dvh] max-w-full rounded-2xl object-contain shadow-2xl"
              />
              {lightbox.images[lightbox.index].caption && (
                <p className="mt-3 max-w-lg rounded-full bg-white/10 px-4 py-1.5 text-center text-xs text-cream sm:text-sm">
                  {lightbox.images[lightbox.index].caption}
                </p>
              )}
              {lightbox.images.length > 1 && (
                <p className="mt-1.5 text-[11px] text-white/55 sm:hidden">
                  Vuốt trái / phải để xem tiếp
                </p>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
