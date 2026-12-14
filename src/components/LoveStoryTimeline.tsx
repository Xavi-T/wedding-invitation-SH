"use client";

import { useRef } from "react";
import { motion, useScroll, useSpring } from "motion/react";
import { Heart } from "lucide-react";
import { weddingConfig } from "@/config/wedding";
import { PastelPhotoPlaceholder, SectionHeading } from "./BotanicalDecor";

interface LoveStoryTimelineProps {
  storyPhotos: string[];
}

export function LoveStoryTimeline({ storyPhotos }: LoveStoryTimelineProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start 75%", "end 70%"],
  });

  const lineScale = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 24,
    restDelta: 0.001,
  });

  return (
    <section
      id="story"
      className="relative overflow-hidden bg-gradient-to-b from-cream via-blush/55 to-cream px-4 py-16 sm:py-24"
    >
      <div className="mx-auto max-w-4xl">
        <SectionHeading
          script="Our Love Story"
          title="Câu Chuyện Tình Yêu"
          subtitle="Những chặng đường ngọt ngào đưa Văn Sơn & Lan Hương về chung một mái nhà."
        />

        <div ref={containerRef} className="relative mt-10">
          {/* Background Static Stem */}
          <div className="absolute top-2 bottom-2 left-4 w-px bg-rose-light/80 md:left-1/2 md:-translate-x-1/2" />

          {/* Scroll-Drawn Animated Rose Stem */}
          <motion.div
            style={{ scaleY: lineScale }}
            className="absolute top-2 bottom-2 left-4 w-[2px] origin-top bg-gradient-to-b from-rose-main via-rose-deep to-sage-main md:left-1/2 md:-translate-x-1/2"
          />

          <div className="space-y-12 md:space-y-16">
            {weddingConfig.loveStory.map((item, index) => {
              const isEven = index % 2 === 0;
              const photo = storyPhotos[index] ?? null;

              return (
                <div
                  key={item.id}
                  className="relative flex flex-col gap-4 pl-9 md:grid md:grid-cols-2 md:items-center md:gap-12 md:pl-0"
                >
                  {/* Milestone Node */}
                  <motion.div
                    initial={{ scale: 0, opacity: 0 }}
                    whileInView={{ scale: 1, opacity: 1 }}
                    viewport={{ once: true, amount: 0.6 }}
                    transition={{ type: "spring", stiffness: 260, damping: 18 }}
                    className="absolute top-5 left-4 z-10 flex h-8 w-8 -translate-x-1/2 items-center justify-center rounded-full border-2 border-rose-main/60 bg-cream shadow-sm md:top-1/2 md:left-1/2 md:-translate-y-1/2"
                  >
                    <Heart className="h-3.5 w-3.5 fill-rose-main text-rose-deep" />
                  </motion.div>

                  {/* Polaroid Card */}
                  <motion.div
                    initial={{
                      opacity: 0,
                      y: 28,
                      rotate: isEven ? -2.2 : 2.2,
                    }}
                    whileInView={{
                      opacity: 1,
                      y: 0,
                      rotate: isEven ? -1.2 : 1.2,
                    }}
                    whileHover={{ rotate: 0, y: -4 }}
                    viewport={{ once: true, amount: 0.3 }}
                    transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
                    className={`${
                      isEven ? "md:order-1 md:pr-4" : "md:order-2 md:pl-4"
                    }`}
                  >
                    <div className="rounded-2xl border border-rose-light/70 bg-white p-3 pb-4 shadow-[0_18px_40px_-22px_rgba(184,111,124,0.38)]">
                      <div className="overflow-hidden rounded-xl">
                        {photo ? (
                          <img
                            src={photo}
                            alt={item.title}
                            loading="lazy"
                            decoding="async"
                            className="aspect-[4/5] w-full object-cover object-top transition-transform duration-700 hover:scale-105"
                          />
                        ) : (
                          <PastelPhotoPlaceholder
                            aspectClass="aspect-[4/5]"
                            label={item.tag}
                            sublabel={item.date}
                          />
                        )}
                      </div>
                      <p className="mt-2.5 text-center font-script text-xl text-rose-deep">
                        {item.date}
                      </p>
                    </div>
                  </motion.div>

                  {/* Narrative Card */}
                  <motion.div
                    initial={{ opacity: 0, x: isEven ? 24 : -24 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, amount: 0.3 }}
                    transition={{ duration: 0.75, delay: 0.1 }}
                    className={`${
                      isEven
                        ? "md:order-2 md:pl-4 md:text-left"
                        : "md:order-1 md:pr-4 md:text-right"
                    }`}
                  >
                    <div className="glass-card rounded-3xl p-6">
                      <span className="inline-block rounded-full bg-blush-deep/80 px-3 py-1 text-[11px] font-semibold tracking-[0.18em] text-rose-deep uppercase">
                        {item.tag}
                      </span>
                      <h3 className="mt-3 font-serif text-2xl font-semibold text-ink">
                        {item.title}
                      </h3>
                      <p className="mt-2.5 text-sm leading-relaxed text-ink-soft">
                        {item.description}
                      </p>
                    </div>
                  </motion.div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
