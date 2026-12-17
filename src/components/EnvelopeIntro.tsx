"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Heart, Sparkles } from "lucide-react";
import { weddingConfig, type ResolvedInvitation } from "@/config/wedding";

interface EnvelopeIntroProps {
  invitation: ResolvedInvitation;
  isOpen: boolean;
  onOpen: () => void;
}

interface BurstParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  color: string;
  isStar: boolean;
}

const BURST_COLORS = [
  "#F4CFD7",
  "#E8A6B4",
  "#E9C39A",
  "#FFF7EC",
  "#D8929E",
  "#CFE2D6",
];

export function EnvelopeIntro({
  invitation,
  isOpen,
  onOpen,
}: EnvelopeIntroProps) {
  const [unfolding, setUnfolding] = useState(false);
  const burstCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!unfolding) return;
    const canvas = burstCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const width = window.innerWidth;
    const height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const originX = width / 2;
    const originY = height * 0.52;

    const particles: BurstParticle[] = Array.from({ length: 72 }, (_, idx) => {
      const angle = (Math.PI * 2 * idx) / 72 + (Math.random() - 0.5) * 0.35;
      const speed = 2.6 + Math.random() * 7.2;
      return {
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.8,
        size: 2 + Math.random() * 3.8,
        life: 0,
        maxLife: 42 + Math.random() * 26,
        color: BURST_COLORS[Math.floor(Math.random() * BURST_COLORS.length)],
        isStar: idx % 3 === 0,
      };
    });

    let rafId = 0;
    const render = () => {
      ctx.clearRect(0, 0, width, height);
      let alive = false;

      for (const p of particles) {
        p.life += 1;
        if (p.life >= p.maxLife) continue;
        alive = true;

        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.96;
        p.vy = p.vy * 0.96 + 0.08;

        const alpha = Math.max(0, 1 - p.life / p.maxLife);
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;

        if (p.isStar) {
          const r = p.size * 1.9;
          ctx.beginPath();
          ctx.moveTo(0, -r);
          ctx.quadraticCurveTo(0, 0, r, 0);
          ctx.quadraticCurveTo(0, 0, 0, r);
          ctx.quadraticCurveTo(0, 0, -r, 0);
          ctx.quadraticCurveTo(0, 0, 0, -r);
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      if (alive) {
        rafId = requestAnimationFrame(render);
      }
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [unfolding]);

  const handleTriggerOpen = () => {
    if (unfolding) return;
    setUnfolding(true);
    setTimeout(() => {
      onOpen();
    }, 1050);
  };

  const slot = invitation.spotlightSlot;

  return (
    <AnimatePresence>
      {!isOpen && (
        <motion.div
          key="envelope-overlay"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.04 }}
          transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-50 flex min-h-[100dvh] flex-col items-center justify-center overflow-hidden px-4 py-6 [perspective:1400px]"
        >
          {/* 3D Split Silk Doors parting on open */}
          <motion.div
            aria-hidden="true"
            animate={
              unfolding
                ? { rotateY: -86, x: "-18%", opacity: 0.25 }
                : { rotateY: 0, x: "0%", opacity: 1 }
            }
            transition={{ duration: 0.9, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformOrigin: "left center" }}
            className="pointer-events-none absolute inset-y-0 left-0 w-1/2 border-r border-rose-light/50 bg-gradient-to-br from-[#FFFDF9] via-[#FDF2F4] to-[#F8E7EB]"
          />
          <motion.div
            aria-hidden="true"
            animate={
              unfolding
                ? { rotateY: 86, x: "18%", opacity: 0.25 }
                : { rotateY: 0, x: "0%", opacity: 1 }
            }
            transition={{ duration: 0.9, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformOrigin: "right center" }}
            className="pointer-events-none absolute inset-y-0 right-0 w-1/2 border-l border-rose-light/50 bg-gradient-to-bl from-[#FFFDF9] via-[#FDF2F4] to-[#F8E7EB]"
          />

          {/* Rose-Gold Stardust Particle Burst Canvas */}
          <canvas
            ref={burstCanvasRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-30 h-full w-full"
          />

          {/* Ambient Pastel Orbs */}
          <div className="pointer-events-none absolute -top-24 -left-24 h-72 w-72 rounded-full bg-rose-light/45 blur-3xl" />
          <div className="pointer-events-none absolute -right-24 -bottom-24 h-80 w-80 rounded-full bg-sage-soft/70 blur-3xl" />

          {/* Subtle Skip Button for Returning Guests */}
          <button
            type="button"
            onClick={onOpen}
            className="safe-top-control absolute right-4 z-20 rounded-full px-3 py-1.5 text-xs font-medium text-ink-muted transition hover:bg-cream/70 hover:text-rose-deep"
          >
            Vào thẳng thiệp →
          </button>

          {/* Top Script Caption */}
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={
              unfolding
                ? { opacity: 0, y: -24 }
                : { opacity: 1, y: 0 }
            }
            transition={{ duration: 0.55 }}
            className="relative z-20 mb-4 text-center sm:mb-6"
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
            animate={
              unfolding
                ? { opacity: 0, scale: 1.08, y: -18 }
                : { opacity: 1, y: 0, scale: 1 }
            }
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            onClick={handleTriggerOpen}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") handleTriggerOpen();
            }}
            aria-label="Mở thiệp cưới Văn Sơn & Lan Hương"
            className="group relative z-20 w-full max-w-[380px] cursor-pointer [perspective:1200px]"
          >
            {/* Inner Invitation Letter Sliding Up */}
            <motion.div
              animate={
                unfolding
                  ? { y: -96, scale: 1.04, opacity: 1 }
                  : { y: 0, scale: 0.96, opacity: 0.97 }
              }
              transition={{ duration: 0.72, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="mx-3 rounded-t-2xl border border-[#E8C5B0]/70 bg-gradient-to-b from-cream to-[#FFF9F4] px-5 pt-5 pb-7 text-center shadow-lg sm:mx-4 sm:px-6 sm:pt-6 sm:pb-8"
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
            <div className="relative -mt-6 h-48 overflow-hidden rounded-b-3xl rounded-t-lg border border-rose-main/35 bg-gradient-to-br from-[#FBE7EB] via-[#F7DCE2] to-[#F3CFD7] shadow-[0_24px_55px_-20px_rgba(184,111,124,0.48)]">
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
                animate={unfolding ? { rotateX: 168, opacity: 0.4 } : { rotateX: 0 }}
                transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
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

              {/* Glowing Rose-Gold Wax Seal */}
              <motion.div
                animate={
                  unfolding
                    ? { scale: 1.45, opacity: 0 }
                    : { scale: [1, 1.06, 1] }
                }
                transition={
                  unfolding
                    ? { duration: 0.32 }
                    : { duration: 2.5, repeat: Infinity, ease: "easeInOut" }
                }
                className="absolute top-[74px] left-1/2 z-10 -translate-x-1/2"
              >
                <div className="relative flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#FFF6E8]/90 bg-gradient-to-br from-[#E7A6AE] via-[#D48392] to-[#B96978] text-cream shadow-[0_10px_28px_rgba(184,111,124,0.55)] transition-transform duration-300 group-hover:scale-105">
                  <span className="pointer-events-none absolute -inset-2 rounded-full border border-[#E9C39A]/60 opacity-80 animate-ping [animation-duration:2.6s]" />
                  <div className="flex flex-col items-center leading-none">
                    <Heart className="mb-0.5 h-3.5 w-3.5 fill-cream/90 text-cream" />
                    <span className="font-serif text-[11px] font-semibold tracking-wider">
                      VS·LH
                    </span>
                  </div>
                </div>
              </motion.div>

              <div className="absolute inset-x-0 bottom-3.5 text-center">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-cream/85 px-4 py-1 text-xs font-medium text-rose-deep shadow-xs">
                  Chạm dấu sáp để mở thiệp 3D
                </span>
              </div>
            </div>
          </motion.div>

          {/* Secondary Action Button */}
          <motion.button
            type="button"
            onClick={handleTriggerOpen}
            initial={{ opacity: 0, y: 12 }}
            animate={unfolding ? { opacity: 0, y: 16 } : { opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            className="btn-shimmer relative z-20 mt-5 inline-flex min-h-[46px] items-center gap-2 rounded-full bg-rose-deep px-7 py-3 text-sm font-medium text-cream shadow-[0_12px_28px_-10px_rgba(184,111,124,0.75)] transition hover:bg-[#a9616e] active:scale-[0.98] sm:mt-7"
          >
            <Heart className="h-4 w-4 fill-cream/80" />
            <span>Mở Thiệp Cưới</span>
          </motion.button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
