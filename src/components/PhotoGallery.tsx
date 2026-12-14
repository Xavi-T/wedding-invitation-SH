"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight, Expand, Images, X } from "lucide-react";
import type { GalleryPhoto } from "@/lib/media";
import { PastelPhotoPlaceholder, SectionHeading } from "./BotanicalDecor";

interface PhotoGalleryProps {
  photos: GalleryPhoto[];
}

const INITIAL_VISIBLE = 12;

export function PhotoGallery({ photos }: PhotoGalleryProps) {
  const [showAll, setShowAll] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const hasPhotos = photos.length > 0;
  const visiblePhotos = showAll ? photos : photos.slice(0, INITIAL_VISIBLE);

  const closeLightbox = () => setLightboxIndex(null);

  const showPrev = () => {
    setLightboxIndex((prev) =>
      prev === null ? null : (prev - 1 + photos.length) % photos.length
    );
  };

  const showNext = () => {
    setLightboxIndex((prev) =>
      prev === null ? null : (prev + 1) % photos.length
    );
  };

  useEffect(() => {
    if (lightboxIndex === null) return;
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lightboxIndex, photos.length]);

  return (
    <section
      id="gallery"
      className="relative bg-gradient-to-b from-cream via-blush/50 to-cream px-4 py-16 sm:py-24"
    >
      <div className="mx-auto max-w-5xl">
        <SectionHeading
          script="Wedding Album"
          title="Album Ảnh Cưới"
          subtitle={
            hasPhotos
              ? `Lưu giữ ${photos.length} khoảnh khắc ngọt ngào của Văn Sơn & Lan Hương — chạm vào từng ảnh để xem trọn vẹn.`
              : "Khoảnh khắc hạnh phúc của Văn Sơn & Lan Hương sẽ sớm được cập nhật tại đây."
          }
        />

        {hasPhotos ? (
          <>
            {/* Editorial Masonry Columns (Uses lightweight ~37KB WebP thumbnails with explicit dimensions for CLS=0) */}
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
                  className="group relative block w-full break-inside-avoid overflow-hidden rounded-2xl border border-rose-light/60 bg-white p-1 shadow-xs transition hover:shadow-md sm:p-1.5"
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
        ) : (
          /* Graceful Pastel Preview Grid while user hasn't dropped the ~24 photos yet */
          <div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
              {Array.from({ length: 8 }).map((_, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.55, delay: (idx % 4) * 0.06 }}
                  className="overflow-hidden rounded-2xl border border-rose-light/70 bg-white p-1.5 shadow-xs"
                >
                  <PastelPhotoPlaceholder
                    aspectClass={idx % 3 === 0 ? "aspect-[3/4]" : "aspect-[4/5]"}
                    label={`Ảnh cưới #${String(idx + 1).padStart(2, "0")}`}
                    sublabel="public/images/gallery/"
                  />
                </motion.div>
              ))}
            </div>
            <p className="mt-5 text-center text-xs text-ink-muted">
              Mẹo: Thả ~24 ảnh cưới vào thư mục{" "}
              <code className="rounded bg-blush px-1.5 py-0.5 text-rose-deep">
                public/images/gallery/
              </code>{" "}
              — website sẽ tự động hiển thị toàn bộ album kèm Lightbox vuốt mượt.
            </p>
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
            {/* Top Bar */}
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

            {/* Prev / Next Desktop Controls */}
            {photos.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    showPrev();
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
                    showNext();
                  }}
                  aria-label="Ảnh tiếp theo"
                  className="absolute right-3 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white/12 text-cream transition hover:bg-white/25 sm:right-6"
                >
                  <ChevronRight className="h-6 w-6" />
                </button>
              </>
            )}

            {/* Draggable Image Stage (Loads high-res WebP on demand) */}
            <motion.div
              key={photos[lightboxIndex].src}
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.25}
              onDragEnd={(_, info) => {
                if (info.offset.x < -60) showNext();
                else if (info.offset.x > 60) showPrev();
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
