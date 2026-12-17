"use client";

import dynamic from "next/dynamic";
import { motion } from "motion/react";
import { Move3d, Sparkles } from "lucide-react";

const WeddingRings3DCanvas = dynamic(() => import("./WeddingRings3DCanvas"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[270px] w-full items-center justify-center sm:h-[320px]">
      <div className="h-24 w-24 animate-pulse rounded-full bg-gradient-to-br from-rose-light/60 to-sage-soft/60 blur-md" />
    </div>
  ),
});

export function WeddingRingsShowcase({ active }: { active: boolean }) {
  return (
    <section className="relative px-4 py-8 sm:py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.7 }}
        className="glass-card relative mx-auto max-w-3xl overflow-hidden rounded-3xl px-5 py-6 text-center sm:px-8 sm:py-8"
      >
        {/* Subtle Rose-Gold Aura Behind 3D Canvas */}
        <div className="pointer-events-none absolute top-1/2 left-1/2 h-56 w-56 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-tr from-[#F7D7DE]/55 via-[#F4DEC0]/45 to-[#DCEAE0]/45 blur-3xl" />

        <div className="relative z-10">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blush/90 px-3.5 py-1 text-[11px] font-medium tracking-[0.2em] text-rose-deep uppercase">
            <Sparkles className="h-3 w-3" />
            <span>Two Hearts · One Promise</span>
          </span>

          <h2 className="mt-2.5 font-serif text-2xl font-semibold text-ink sm:text-3xl">
            Tín Vật Trăm Năm
          </h2>

          {/* Lazy-mounted Three.js 3D Rings + Heart Stardust */}
          <div className="relative mx-auto max-w-md">
            {active ? (
              <WeddingRings3DCanvas />
            ) : (
              <div className="h-[270px] w-full sm:h-[320px]" />
            )}
          </div>

          <p className="inline-flex items-center gap-1.5 rounded-full border border-rose-light/80 bg-cream/90 px-4 py-1.5 text-xs text-ink-soft shadow-2xs">
            <Move3d className="h-3.5 w-3.5 text-rose-deep" />
            <span>Chạm và kéo để xoay 360° cặp nhẫn 3D của Sơn &amp; Hương</span>
          </p>
        </div>
      </motion.div>
    </section>
  );
}
