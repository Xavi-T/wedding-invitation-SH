"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Heart, Sparkles } from "lucide-react";
import { weddingConfig, type ResolvedInvitation } from "@/config/wedding";

interface EnvelopeIntroProps {
  invitation: ResolvedInvitation;
  isOpen: boolean;
  onOpen: () => void;
}

export function EnvelopeIntro({
  invitation,
  isOpen,
  onOpen,
}: EnvelopeIntroProps) {
  const [unfolding, setUnfolding] = useState(false);

  const handleTriggerOpen = () => {
    if (unfolding) return;
    setUnfolding(true);
    setTimeout(() => {
      onOpen();
    }, 950);
  };

  const slot = invitation.spotlightSlot;

  return (
    <AnimatePresence>
      {!isOpen && (
        <motion.div
          key="envelope-overlay"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.03 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-50 flex min-h-[100dvh] flex-col items-center justify-center overflow-y-auto bg-gradient-to-b from-[#FFFDF9] via-[#FDF2F4] to-[#F8E7EB] px-4 py-6"
        >
          {/* Ambient Pastel Orbs */}
          <div className="pointer-events-none absolute -top-24 -left-24 h-72 w-72 rounded-full bg-rose-light/45 blur-3xl" />
          <div className="pointer-events-none absolute -right-24 -bottom-24 h-80 w-80 rounded-full bg-sage-soft/70 blur-3xl" />

          {/* Subtle Skip Button for Returning Guests */}
          <button
            type="button"
            onClick={onOpen}
            className="safe-top-control absolute right-4 rounded-full px-3 py-1.5 text-xs font-medium text-ink-muted transition hover:bg-cream/70 hover:text-rose-deep"
          >
            Vào thẳng thiệp →
          </button>

          {/* Top Script Caption */}
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65 }}
            className="mb-4 text-center sm:mb-6"
          >
            <p className="font-script text-3xl text-rose-deep sm:text-4xl">
              Wedding Invitation
            </p>
            <p className="mt-1 text-[11px] font-medium tracking-[0.26em] text-ink-soft uppercase sm:text-xs">
              {weddingConfig.couple.officialDateText}
            </p>
          </motion.div>

          {/* 3D Pastel Envelope Card */}
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.85, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
            onClick={handleTriggerOpen}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") handleTriggerOpen();
            }}
            aria-label="Mở thiệp cưới Văn Sơn & Lan Hương"
            className="group relative w-full max-w-[380px] cursor-pointer [perspective:1200px]"
          >
            {/* Inner Invitation Letter Sliding Up */}
            <motion.div
              animate={
                unfolding
                  ? { y: -76, scale: 1.02, opacity: 1 }
                  : { y: 0, scale: 0.96, opacity: 0.96 }
              }
              transition={{ duration: 0.7, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
              className="mx-3 rounded-t-2xl border border-rose-light/70 bg-cream px-5 pt-5 pb-7 text-center shadow-lg sm:mx-4 sm:px-6 sm:pt-6 sm:pb-8"
            >
              <p className="text-[11px] tracking-[0.25em] text-ink-muted uppercase">
                Trân Trọng Kính Mời
              </p>
              <h2 className="mt-2 font-serif text-2xl font-semibold text-ink sm:text-[26px]">
                {invitation.guestName || "Quý Khách & Gia Đình"}
              </h2>
              <div className="mx-auto my-3 h-px w-16 bg-gradient-to-r from-transparent via-rose-main/60 to-transparent" />
              <p className="font-serif text-lg italic text-rose-deep">
                {weddingConfig.couple.displayTitle}
              </p>
              {invitation.invitedAllDays ? (
                <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-blush px-3.5 py-1 text-xs font-medium text-rose-deep">
                  <Sparkles className="h-3.5 w-3.5 shrink-0" />
                  <span>Cả 2 ngày • 16:30 (16/01) &amp; 08:00 (17/01)</span>
                </div>
              ) : slot ? (
                <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-blush px-3.5 py-1 text-xs font-medium text-rose-deep">
                  <Sparkles className="h-3.5 w-3.5 shrink-0" />
                  <span>
                    {slot.timeText} • {slot.weekday}, {slot.dateText}
                  </span>
                </div>
              ) : (
                <p className="mt-2 text-xs text-ink-soft">
                  {weddingConfig.couple.officialDateFull}
                </p>
              )}
            </motion.div>

            {/* Envelope Pocket Body */}
            <div className="relative -mt-6 h-48 overflow-hidden rounded-b-3xl rounded-t-lg border border-rose-main/30 bg-gradient-to-br from-[#FBE7EB] via-[#F7DCE2] to-[#F3CFD7] shadow-[0_24px_55px_-20px_rgba(184,111,124,0.45)]">
              {/* Envelope Diagonal Fold Lines */}
              <svg
                viewBox="0 0 380 192"
                preserveAspectRatio="none"
                className="pointer-events-none absolute inset-0 h-full w-full"
              >
                <polygon
                  points="0,0 190,104 0,192"
                  fill="rgba(255,253,249,0.28)"
                />
                <polygon
                  points="380,0 190,104 380,192"
                  fill="rgba(255,253,249,0.22)"
                />
                <polygon
                  points="0,192 190,94 380,192"
                  fill="rgba(255,253,249,0.46)"
                />
                <path
                  d="M0 0 L190 104 L380 0"
                  stroke="rgba(216,146,158,0.35)"
                  strokeWidth="1"
                  fill="none"
                />
              </svg>

              {/* 3D Animated Top Flap */}
              <motion.div
                animate={unfolding ? { rotateX: 165, opacity: 0.45 } : { rotateX: 0 }}
                transition={{ duration: 0.65, ease: [0.4, 0, 0.2, 1] }}
                style={{ transformOrigin: "top center" }}
                className="pointer-events-none absolute inset-x-0 top-0 h-28"
              >
                <svg
                  viewBox="0 0 380 112"
                  preserveAspectRatio="none"
                  className="h-full w-full drop-shadow-sm"
                >
                  <polygon
                    points="0,0 380,0 190,108"
                    fill="#F9E1E6"
                    stroke="rgba(216,146,158,0.45)"
                    strokeWidth="1"
                  />
                </svg>
              </motion.div>

              {/* Wax Seal Button */}
              <motion.div
                animate={
                  unfolding
                    ? { scale: 0.65, opacity: 0 }
                    : { scale: [1, 1.05, 1] }
                }
                transition={
                  unfolding
                    ? { duration: 0.35 }
                    : { duration: 2.6, repeat: Infinity, ease: "easeInOut" }
                }
                className="absolute top-[74px] left-1/2 z-10 -translate-x-1/2"
              >
                <div className="relative flex h-16 w-16 items-center justify-center rounded-full border-2 border-cream/80 bg-gradient-to-br from-[#E29CA8] via-[#D48392] to-[#BD6C7B] text-cream shadow-[0_10px_25px_rgba(184,111,124,0.5)] transition-transform duration-300 group-hover:scale-105">
                  <span className="pointer-events-none absolute -inset-2 rounded-full border border-rose-main/40 opacity-75 animate-ping [animation-duration:2.8s]" />
                  <div className="flex flex-col items-center leading-none">
                    <Heart className="mb-0.5 h-3.5 w-3.5 fill-cream/90 text-cream" />
                    <span className="font-serif text-[11px] font-semibold tracking-wider">
                      VS·LH
                    </span>
                  </div>
                </div>
              </motion.div>

              {/* Bottom Micro Label */}
              <div className="absolute inset-x-0 bottom-3.5 text-center">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-cream/85 px-4 py-1 text-xs font-medium text-rose-deep shadow-xs">
                  Chạm dấu sáp để mở thiệp
                </span>
              </div>
            </div>
          </motion.div>

          {/* Secondary Action Button */}
          <motion.button
            type="button"
            onClick={handleTriggerOpen}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.25 }}
            className="btn-shimmer mt-5 inline-flex min-h-[46px] items-center gap-2 rounded-full bg-rose-deep px-7 py-3 text-sm font-medium text-cream shadow-[0_12px_28px_-10px_rgba(184,111,124,0.75)] transition hover:bg-[#a9616e] active:scale-[0.98] sm:mt-7"
          >
            <Heart className="h-4 w-4 fill-cream/80" />
            <span>Mở Thiệp Cưới</span>
          </motion.button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
