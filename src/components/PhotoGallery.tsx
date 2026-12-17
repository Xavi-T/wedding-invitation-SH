"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ChevronLeft,
  ChevronRight,
  Expand,
  Images,
  Layers,
  LayoutGrid,
  X,
} from "lucide-react";
import type { GalleryPhoto } from "@/lib/media";
import { PastelPhotoPlaceholder, SectionHeading } from "./BotanicalDecor";

interface PhotoGalleryProps {
  photos: GalleryPhoto[];
}

const INITIAL_VISIBLE = 12;

function getCircularOffset(index: number, active: number, total: number): number {
  let diff = index - active;
  const half = Math.floor(total / 2);
  if (diff > half) diff -= total;
  if (diff < -half) diff += total;
  return diff;
}

export function PhotoGallery({ photos }: PhotoGalleryProps) {
  const [viewMode, setViewMode] = useState<"coverflow" | "grid">("coverflow");
  const [activeIndex, setActiveIndex] = useState(0);
  const [showAll, setShowAll] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const hasPhotos = photos.length > 0;
  const visiblePhotos = showAll ? photos : photos.slice(0, INITIAL_VISIBLE);

  const closeLightbox = () => setLightboxIndex(null);

  const showPrevLightbox = () => {
    setLightboxIndex((prev) =>
      prev === null ? null : (prev - 1 + photos.length) % photos.length
    );
  };

  const showNextLightbox = () => {
    setLightboxIndex((prev) =>
      prev === null ? null : (prev + 1) % photos.length
    );
  };

  const prevCover = () => {
    setActiveIndex((prev) => (prev - 1 + photos.length) % photos.length);
  };

  const nextCover = () => {
    setActiveIndex((prev) => (prev + 1) % photos.length);
  };

  useEffect(() => {
    if (lightboxIndex === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") showPrevLightbox();
      if (e.key === "ArrowRight") showNextLightbox();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lightboxIndex, photos.length]);

  return (
    <section
      id="gallery"
      className="relative overflow-hidden px-4 py-16 sm:py-24"
    >
      <div className="mx-auto max-w-5xl">
        <SectionHeading
          script="Wedding Album"
          title="Album Ảnh Cưới"
          subtitle={
            hasPhotos
              ? `Lưu giữ ${photos.length} khoảnh khắc ngọt ngào của Văn Sơn & Lan Hương — vuốt 3D hoặc chạm vào từng ảnh để xem trọn vẹn.`
              : "Khoảnh khắc hạnh phúc của Văn Sơn & Lan Hương sẽ sớm được cập nhật tại đây."
          }
        />

        {hasPhotos ? (
          <>
            {/* Mode Switcher: 3D Coverflow vs Grid */}
            <div className="mx-auto mb-8 flex max-w-xs rounded-full border border-rose-light/80 bg-blush/80 p-1">
              <button
                type="button"
                onClick={() => setViewMode("coverflow")}
                className={`relative flex flex-1 items-center justify-center gap-1.5 rounded-full py-2 text-xs font-semibold transition ${
                  viewMode === "coverflow"
                    ? "text-cream"
                    : "text-ink-soft hover:text-ink"
                }`}
              >
                {viewMode === "coverflow" && (
                  <motion.span
                    layoutId="galleryViewMode"
                    transition={{ type: "spring", stiffness: 360, damping: 28 }}
                    className="absolute inset-0 rounded-full bg-rose-deep shadow-xs"
                  />
                )}
                <Layers className="relative z-10 h-3.5 w-3.5" />
                <span className="relative z-10">3D Coverflow</span>
              </button>

              <button
                type="button"
                onClick={() => setViewMode("grid")}
                className={`relative flex flex-1 items-center justify-center gap-1.5 rounded-full py-2 text-xs font-semibold transition ${
                  viewMode === "grid"
                    ? "text-cream"
                    : "text-ink-soft hover:text-ink"
                }`}
              >
                {viewMode === "grid" && (
                  <motion.span
                    layoutId="galleryViewMode"
                    transition={{ type: "spring", stiffness: 360, damping: 28 }}
                    className="absolute inset-0 rounded-full bg-rose-deep shadow-xs"
                  />
                )}
                <LayoutGrid className="relative z-10 h-3.5 w-3.5" />
                <span className="relative z-10">Lưới {photos.length} ảnh</span>
              </button>
            </div>

            {viewMode === "coverflow" ? (
              /* Interactive 3D Coverflow Stage */
              <div className="relative mx-auto max-w-4xl select-none">
                <motion.div
                  drag="x"
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.2}
                  onDragEnd={(_, info) => {
                    if (info.offset.x < -45) nextCover();
                    else if (info.offset.x > 45) prevCover();
                  }}
                  style={{ perspective: 1300 }}
                  className="relative flex h-[380px] w-full cursor-grab items-center justify-center overflow-visible active:cursor-grabbing sm:h-[470px]"
                >
                  {photos.map((photo, index) => {
                    const offset = getCircularOffset(
                      index,
                      activeIndex,
                      photos.length
                    );
                    if (Math.abs(offset) > 2) return null;

                    const isCenter = offset === 0;
                    const translateX =
                      offset === 0
                        ? "0%"
                        : offset === -1
                        ? "-62%"
                        : offset === 1
                        ? "62%"
                        : offset === -2
                        ? "-105%"
                        : "105%";

                    return (
                      <motion.div
                        key={photo.src}
                        initial={false}
                        animate={{
                          x: translateX,
                          scale: isCenter
                            ? 1
                            : Math.abs(offset) === 1
                            ? 0.8
                            : 0.64,
                          rotateY: offset * -34,
                          opacity: isCenter
                            ? 1
                            : Math.abs(offset) === 1
                            ? 0.78
                            : 0.35,
                          zIndex: 20 - Math.abs(offset) * 5,
                        }}
                        transition={{
                          type: "spring",
                          stiffness: 240,
                          damping: 26,
                          mass: 0.7,
                        }}
                        onClick={() => {
                          if (isCenter) setLightboxIndex(index);
                          else setActiveIndex(index);
                        }}
                        style={{ transformStyle: "preserve-3d" }}
                        className="absolute w-[230px] cursor-pointer sm:w-[290px]"
                      >
                        <div
                          className={`overflow-hidden rounded-3xl border bg-[#141D42]/95 p-2 transition-shadow duration-300 ${
                            isCenter
                              ? "border-[#F0C2A8]/70 shadow-[0_28px_65px_-18px_rgba(2,5,22,0.95),0_0_28px_-6px_rgba(240,194,168,0.4)]"
                              : "border-rose-light/70 shadow-lg"
                          }`}
                        >
                          <div className="relative aspect-[3/4] overflow-hidden rounded-2xl bg-blush/50">
                            <img
                              src={photo.thumbSrc || photo.src}
                              alt={photo.alt}
                              width={photo.width}
                              height={photo.height}
                              loading={Math.abs(offset) <= 1 ? "eager" : "lazy"}
                              decoding="async"
                              draggable={false}
                              className="h-full w-full object-cover object-top"
                            />
                            {isCenter && (
                              <span className="absolute right-2.5 bottom-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-cream/90 text-rose-deep shadow-sm">
                                <Expand className="h-4 w-4" />
                              </span>
                            )}
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </motion.div>

                {/* Coverflow Controls */}
                <div className="mt-5 flex items-center justify-center gap-4">
                  <button
                    type="button"
                    onClick={prevCover}
                    aria-label="Ảnh trước"
                    className="flex h-11 w-11 items-center justify-center rounded-full border border-rose-main/35 bg-cream text-rose-deep shadow-xs transition hover:bg-blush active:scale-95"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>

                  <div className="text-center">
                    <p className="font-serif text-base font-semibold text-ink">
                      {String(activeIndex + 1).padStart(2, "0")} /{" "}
                      {String(photos.length).padStart(2, "0")}
                    </p>
                    <p className="text-[11px] text-ink-muted">
                      Vuốt ngang để xoay 3D · Chạm ảnh giữa để phóng to
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={nextCover}
                    aria-label="Ảnh tiếp theo"
                    className="flex h-11 w-11 items-center justify-center rounded-full border border-rose-main/35 bg-cream text-rose-deep shadow-xs transition hover:bg-blush active:scale-95"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </div>
              </div>
            ) : (
              /* Fast Editorial Masonry Grid */
              <>
                <div className="columns-2 gap-2.5 space-y-2.5 sm:columns-3 sm:gap-4 sm:space-y-4 lg:columns-4">
                  {visiblePhotos.map((photo, index) => (
                    <motion.button
                      key={photo.src}
                      type="button"
                      onClick={() => setLightboxIndex(index)}
                      initial={{ opacity: 0, y: 16 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.1 }}
                      transition={{
                        duration: 0.45,
                        delay: (index % 4) * 0.04,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className="group relative block w-full break-inside-avoid overflow-hidden rounded-2xl border border-rose-deep/25 bg-[#141D42]/90 p-1 shadow-xs transition hover:border-rose-deep/55 sm:p-1.5"
                    >
                      <div className="relative overflow-hidden rounded-xl bg-blush/50">
                        <img
                          src={photo.thumbSrc || photo.src}
                          alt={photo.alt}
                          width={photo.width}
                          height={photo.height}
                          loading="lazy"
                          decoding="async"
                          className="h-auto w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 flex items-center justify-center bg-ink/0 transition-colors duration-300 group-hover:bg-ink/20">
                          <span className="flex h-9 w-9 scale-75 items-center justify-center rounded-full bg-cream/90 text-rose-deep opacity-0 shadow-sm transition-all duration-300 group-hover:scale-100 group-hover:opacity-100">
                            <Expand className="h-4 w-4" />
                          </span>
                        </div>
                      </div>
                    </motion.button>
                  ))}
                </div>

                {photos.length > INITIAL_VISIBLE && (
                  <div className="mt-8 text-center">
                    <button
                      type="button"
                      onClick={() => setShowAll((prev) => !prev)}
                      className="inline-flex items-center gap-2 rounded-full border border-rose-main/40 bg-cream px-6 py-2.5 text-sm font-medium text-rose-deep shadow-xs transition hover:bg-blush"
                    >
                      <Images className="h-4 w-4" />
                      <span>
                        {showAll
                          ? "Thu gọn bớt ảnh"
                          : `Xem tất cả ${photos.length} ảnh cưới`}
                      </span>
                    </button>
                  </div>
                )}
              </>
            )}
          </>
        ) : (
          <div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
              {Array.from({ length: 8 }).map((_, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.55, delay: (idx % 4) * 0.06 }}
                  className="overflow-hidden rounded-2xl border border-rose-light/70 bg-[#141D42]/90 p-1.5 shadow-xs"
                >
                  <PastelPhotoPlaceholder
                    aspectClass={idx % 3 === 0 ? "aspect-[3/4]" : "aspect-[4/5]"}
                    label={`Ảnh cưới #${String(idx + 1).padStart(2, "0")}`}
                    sublabel="public/images/gallery/"
                  />
                </motion.div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Fullscreen Swipeable Lightbox */}
      <AnimatePresence>
        {lightboxIndex !== null && photos[lightboxIndex] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#281E20]/92 p-4 backdrop-blur-md"
            onClick={closeLightbox}
          >
            <div
              className="absolute inset-x-0 top-0 flex items-center justify-between px-5 py-4 text-cream"
              onClick={(e) => e.stopPropagation()}
            >
              <span className="rounded-full bg-white/10 px-3.5 py-1 text-xs font-medium tracking-wider">
                {String(lightboxIndex + 1).padStart(2, "0")} /{" "}
                {String(photos.length).padStart(2, "0")}
              </span>
              <button
                type="button"
                onClick={closeLightbox}
                aria-label="Đóng xem ảnh"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white/12 text-cream transition hover:bg-white/25"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {photos.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    showPrevLightbox();
                  }}
                  aria-label="Ảnh trước"
                  className="absolute left-3 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white/12 text-cream transition hover:bg-white/25 sm:left-6"
                >
                  <ChevronLeft className="h-6 w-6" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    showNextLightbox();
                  }}
                  aria-label="Ảnh tiếp theo"
                  className="absolute right-3 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white/12 text-cream transition hover:bg-white/25 sm:right-6"
                >
                  <ChevronRight className="h-6 w-6" />
                </button>
              </>
            )}

            <motion.div
              key={photos[lightboxIndex].src}
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.25}
              onDragEnd={(_, info) => {
                if (info.offset.x < -60) showNextLightbox();
                else if (info.offset.x > 60) showPrevLightbox();
              }}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.22 }}
              onClick={(e) => e.stopPropagation()}
              className="flex max-h-[82dvh] max-w-[94vw] cursor-grab flex-col items-center active:cursor-grabbing"
            >
              <img
                src={photos[lightboxIndex].src}
                alt={photos[lightboxIndex].alt}
                decoding="async"
                className="max-h-[76dvh] max-w-full rounded-2xl object-contain shadow-2xl"
              />
              <p className="mt-3 text-[11px] text-white/65 sm:hidden">
                Vuốt trái / phải để chuyển ảnh
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
