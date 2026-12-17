"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { Gift, Heart } from "lucide-react";
import { weddingConfig, type ResolvedInvitation } from "@/config/wedding";
import type { MediaManifest } from "@/lib/media";
import type { WishRecord } from "@/lib/supabase";
import { CoupleSection } from "./CoupleSection";
import { EnvelopeIntro } from "./EnvelopeIntro";
import { EventsSection } from "./EventsSection";
import { FloatingNav } from "./FloatingNav";
import { FullPage3DStage } from "./FullPage3DStage";
import { GiftModal } from "./GiftModal";
import { GlowingRibbonOverlay } from "./GlowingRibbonOverlay";
import { GuestbookSection } from "./GuestbookSection";
import { HeroSection } from "./HeroSection";
import { LoveStoryTimeline } from "./LoveStoryTimeline";
import { MusicPlayer } from "./MusicPlayer";
import { PhotoGallery } from "./PhotoGallery";
import { RsvpSection } from "./RsvpSection";
import { ScrollDepth3D } from "./ScrollDepth3D";
import { ScrollSpotlight } from "./ScrollSpotlight";
import { SmoothScrollProvider } from "./SmoothScrollProvider";

interface WeddingExperienceProps {
  invitation: ResolvedInvitation;
  media: MediaManifest;
  initialWishes: WishRecord[];
}

export function WeddingExperience({
  invitation,
  media,
  initialWishes,
}: WeddingExperienceProps) {
  const [envelopeOpen, setEnvelopeOpen] = useState(false);
  const [giftModalOpen, setGiftModalOpen] = useState(false);

  return (
    <SmoothScrollProvider enabled={envelopeOpen}>
      <div className="pastel-paper relative min-h-screen">
        {/* Interactive 3D Wax-Seal Envelope Opening */}
        <EnvelopeIntro
          invitation={invitation}
          isOpen={envelopeOpen}
          onOpen={() => setEnvelopeOpen(true)}
        />

        {/* Warm Wedding Spotlight Beam following scroll (pure GPU transform) */}
        <ScrollSpotlight />

        {/* Full-Page 3D Morphing Particle & Silk Constellation Stage (0% -> 100% scroll) */}
        <FullPage3DStage />

        {/* Scroll-Driven Glowing Silk Ribbons */}
        <GlowingRibbonOverlay />

        {/* Main Invitation Flow with 3D Scroll Depth Perspective */}
        <main className="relative z-10 pb-24">
          <HeroSection
            invitation={invitation}
            heroCover={media.heroCover}
            fallbackPhoto={media.gallery[0]?.src ?? null}
          />

          <ScrollDepth3D>
            <CoupleSection
              groomPhoto={media.groomPhoto}
              bridePhoto={media.bridePhoto}
            />
          </ScrollDepth3D>

          <ScrollDepth3D>
            <LoveStoryTimeline storyImageMap={media.storyImageMap} />
          </ScrollDepth3D>

          <ScrollDepth3D>
            <EventsSection invitation={invitation} />
          </ScrollDepth3D>

          <ScrollDepth3D>
            <PhotoGallery photos={media.gallery} />
          </ScrollDepth3D>

          <ScrollDepth3D>
            <RsvpSection invitation={invitation} />
          </ScrollDepth3D>

          <ScrollDepth3D>
            <GuestbookSection
              invitation={invitation}
              initialWishes={initialWishes}
            />
          </ScrollDepth3D>

          {/* Digital Gift Box Banner Section */}
          <section className="px-4 py-14 sm:py-20">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.7 }}
              className="glass-card mx-auto max-w-2xl rounded-3xl p-8 text-center sm:p-10"
            >
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-blush-deep text-rose-deep">
                <Gift className="h-6 w-6" />
              </div>
              <p className="mt-3 font-script text-3xl text-rose-deep">
                Wedding Gift
              </p>
              <h2 className="mt-1 font-serif text-3xl font-semibold text-ink">
                Hộp Mừng Cưới
              </h2>
              <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-ink-soft">
                Nếu bạn ở xa hoặc chưa tiện sắp xếp thời gian đến chung vui, bạn
                có thể gửi gắm tình cảm đến Văn Sơn &amp; Lan Hương qua hộp mừng
                cưới trực tuyến nhé.
              </p>
              <button
                type="button"
                onClick={() => setGiftModalOpen(true)}
                className="btn-shimmer mt-6 inline-flex items-center gap-2 rounded-full bg-rose-deep px-7 py-3 text-sm font-semibold text-cream shadow-[0_12px_28px_-10px_rgba(184,111,124,0.75)] transition hover:bg-[#a9616e]"
              >
                <Gift className="h-4 w-4" />
                <span>Mở Hộp Mừng Cưới (QR)</span>
              </button>
            </motion.div>
          </section>

          {/* Footer */}
          <footer className="px-4 pt-6 pb-12 text-center">
            <div className="mx-auto max-w-lg">
              <p className="font-script text-4xl text-rose-deep">Thank You</p>
              <p className="mt-2 font-serif text-2xl font-semibold text-ink">
                {weddingConfig.couple.displayTitle}
              </p>
              <p className="mt-1 text-xs tracking-[0.25em] text-ink-muted uppercase">
                {weddingConfig.couple.officialDateText}
              </p>
              <p className="mt-4 inline-flex items-center gap-1.5 text-xs text-ink-soft">
                <span>Chân thành cảm ơn sự hiện diện và lời chúc phúc của quý vị</span>
                <Heart className="h-3.5 w-3.5 fill-rose-main text-rose-deep" />
              </p>
            </div>
          </footer>
        </main>

        {/* Floating Controls & Modals */}
        <MusicPlayer
          audioTrack={media.audioTrack}
          shouldAutoPlay={envelopeOpen}
        />

        {envelopeOpen && (
          <FloatingNav onOpenGift={() => setGiftModalOpen(true)} />
        )}

        <GiftModal
          isOpen={giftModalOpen}
          initialSide={invitation.preferredSide}
          groomQr={media.groomQr}
          brideQr={media.brideQr}
          onClose={() => setGiftModalOpen(false)}
        />
      </div>
    </SmoothScrollProvider>
  );
}
