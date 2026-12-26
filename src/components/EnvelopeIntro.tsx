"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Heart, Sparkles } from "lucide-react";
import {
  weddingConfig,
  type ResolvedInvitation,
} from "@/config/wedding";
import {
  getLocalizedBothDaysSummary,
  getLocalizedSlot,
  UI_TEXT,
  useLocale,
} from "@/lib/i18n";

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
  "#FFF7E8",
  "#F7D7A8",
  "#F3B5C6",
  "#B5DCFA",
  "#D4C2FA",
  "#9CE0CE",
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

    const width = window.innerWidth;
    const height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;

    const originX = width / 2;
    const originY = height * 0.52;

    const particles: BurstParticle[] = Array.from({ length: 76 }, (_, idx) => {
      const angle = (Math.PI * 2 * idx) / 76 + (Math.random() - 0.5) * 0.35;
      const speed = 2.8 + Math.random() * 7.5;
      return {
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.8,
        size: 1.8 + Math.random() * 3.4,
        life: 0,
        maxLife: 44 + Math.random() * 26,
        color: BURST_COLORS[Math.floor(Math.random() * BURST_COLORS.length)],
        isStar: idx % 2 === 0,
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
        p.vy = p.vy * 0.96 + 0.06;

        const alpha = Math.max(0, 1 - p.life / p.maxLife);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;

        if (p.isStar) {
          const r = p.size * 2.1;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y - r);
          ctx.quadraticCurveTo(p.x, p.y, p.x + r, p.y);
          ctx.quadraticCurveTo(p.x, p.y, p.x, p.y + r);
          ctx.quadraticCurveTo(p.x, p.y, p.x - r, p.y);
          ctx.quadraticCurveTo(p.x, p.y, p.x, p.y - r);
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;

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
    }, 1020);
  };

  const { locale } = useLocale();
  const t = UI_TEXT[locale].envelope;
  const rawSlot = invitation.spotlightSlot;
  const slot = rawSlot ? getLocalizedSlot(rawSlot, locale) : null;

  return (
    <AnimatePresence>
      {!isOpen && (
        <motion.div
          key="envelope-overlay"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.03 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-50 flex min-h-[100dvh] flex-col items-center justify-center overflow-hidden px-4 py-6 [perspective:1400px]"
        >
          {/* 3D Split Midnight Velvet Doors parting on open */}
          <motion.div
            aria-hidden="true"
            animate={
              unfolding
                ? { rotateY: -86, x: "-18%", opacity: 0.2 }
                : { rotateY: 0, x: "0%", opacity: 1 }
            }
            transition={{ duration: 0.88, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformOrigin: "left center" }}
            className="pointer-events-none absolute inset-y-0 left-0 w-1/2 border-r border-[#F0C2A8]/25 bg-gradient-to-br from-[#080C1F] via-[#101738] to-[#1A2048]"
          />
          <motion.div
            aria-hidden="true"
            animate={
              unfolding
                ? { rotateY: 86, x: "18%", opacity: 0.2 }
                : { rotateY: 0, x: "0%", opacity: 1 }
            }
            transition={{ duration: 0.88, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformOrigin: "right center" }}
            className="pointer-events-none absolute inset-y-0 right-0 w-1/2 border-l border-[#F0C2A8]/25 bg-gradient-to-bl from-[#080C1F] via-[#101738] to-[#1A2048]"
          />

          {/* Celestial Starlight Burst Canvas */}
          <canvas
            ref={burstCanvasRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-30 h-full w-full"
          />

          {/* Subtle Moonlight & Nebula Aura */}
          <div
            aria-hidden="true"
            style={{
              background:
                "radial-gradient(circle at 50% 45%, rgba(247, 215, 168, 0.16) 0%, rgba(168, 128, 216, 0.08) 40%, transparent 70%)",
            }}
            className="pointer-events-none absolute inset-0 z-10"
          />

          {/* Skip Button for Returning Guests */}
          <button
            type="button"
            onClick={onOpen}
            className="safe-top-control absolute right-4 z-20 rounded-full px-3 py-1.5 text-xs font-medium text-ink-muted transition hover:bg-blush hover:text-rose-deep"
          >
            {t.skip}
          </button>

          {/* Top Script Caption */}
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={unfolding ? { opacity: 0, y: -24 } : { opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            className="relative z-20 mb-4 text-center sm:mb-6"
          >
            <p className="font-script text-3xl text-rose-deep sm:text-4xl">
              Written in the Stars
            </p>
            <p className="mt-1 text-[11px] font-medium tracking-[0.26em] text-ink-soft uppercase sm:text-xs">
              Wedding Invitation · {weddingConfig.couple.officialDateText}
            </p>
          </motion.div>

          {/* 3D Midnight & Rose-Gold Foil Envelope Card */}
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
            {/* Inner Starlight Invitation Card Sliding Up */}
            <motion.div
              animate={
                unfolding
                  ? { y: -96, scale: 1.04, opacity: 1 }
                  : { y: 0, scale: 0.96, opacity: 0.98 }
              }
              transition={{ duration: 0.72, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="mx-3 rounded-t-2xl border border-[#F0C2A8]/45 bg-gradient-to-b from-[#172047] to-[#111837] px-5 pt-5 pb-7 text-center shadow-2xl sm:mx-4 sm:px-6 sm:pt-6 sm:pb-8"
            >
              <p className="text-[11px] tracking-[0.25em] text-ink-muted uppercase">
                {t.invitedBy}
              </p>
              <h2 className="mt-2 font-serif text-2xl font-semibold text-ink sm:text-[26px]">
                {invitation.guestName || t.defaultGuest}
              </h2>
              <div className="mx-auto my-3 h-px w-16 bg-gradient-to-r from-transparent via-[#F0C2A8]/70 to-transparent" />
              <p className="font-serif text-lg italic text-rose-deep">
                {locale === "en"
                  ? "Van Son & Lan Huong"
                  : weddingConfig.couple.displayTitle}
              </p>
              {invitation.invitedAllDays ? (
                <div className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-rose-deep/30 bg-blush-deep/80 px-3.5 py-1 text-xs font-medium text-rose-deep">
                  <Sparkles className="h-3.5 w-3.5 shrink-0" />
                  <span>
                    {t.bothDaysPrefix} •{" "}
                    {getLocalizedBothDaysSummary(
                      invitation.preferredSide,
                      locale
                    )}
                  </span>
                </div>
              ) : slot ? (
                <div className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-rose-deep/30 bg-blush-deep/80 px-3.5 py-1 text-xs font-medium text-rose-deep">
                  <Sparkles className="h-3.5 w-3.5 shrink-0" />
                  <span>
                    {slot.timeText} • {slot.weekday}, {slot.dateText}
                  </span>
                </div>
              ) : (
                <p className="mt-2 text-xs text-ink-soft">
                  {t.officialDateFull}
                </p>
              )}
            </motion.div>

            {/* Midnight Velvet Envelope Body */}
            <div className="relative -mt-6 h-48 overflow-hidden rounded-b-3xl rounded-t-lg border border-[#F0C2A8]/40 bg-gradient-to-br from-[#1B244E] via-[#151D42] to-[#0F1533] shadow-[0_28px_65px_-18px_rgba(2,5,20,0.9)]">
              <svg
                viewBox="0 0 380 192"
                preserveAspectRatio="none"
                className="pointer-events-none absolute inset-0 h-full w-full"
              >
                <polygon
                  points="0,0 190,104 0,192"
                  fill="rgba(240,194,168,0.06)"
                />
                <polygon
                  points="380,0 190,104 380,192"
                  fill="rgba(240,194,168,0.04)"
                />
                <polygon
                  points="0,192 190,94 380,192"
                  fill="rgba(255,244,230,0.08)"
                />
                <path
                  d="M0 0 L190 104 L380 0"
                  stroke="rgba(240,194,168,0.45)"
                  strokeWidth="1.2"
                  fill="none"
                />
              </svg>

              {/* 3D Animated Top Flap */}
              <motion.div
                animate={unfolding ? { rotateX: 168, opacity: 0.35 } : { rotateX: 0 }}
                transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
                style={{ transformOrigin: "top center" }}
                className="pointer-events-none absolute inset-x-0 top-0 h-28"
              >
                <svg
                  viewBox="0 0 380 112"
                  preserveAspectRatio="none"
                  className="h-full w-full drop-shadow-md"
                >
                  <polygon
                    points="0,0 380,0 190,108"
                    fill="#1D2652"
                    stroke="rgba(240,194,168,0.5)"
                    strokeWidth="1.2"
                  />
                </svg>
              </motion.div>

              {/* Glowing Champagne-Gold Wax Seal */}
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
                <div className="relative flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#FFF3DF]/85 bg-gradient-to-br from-[#F7DAB0] via-[#E8B2BE] to-[#C8889A] text-[#090E23] shadow-[0_0_28px_rgba(247,215,168,0.55)] transition-transform duration-300 group-hover:scale-105">
                  <span className="pointer-events-none absolute -inset-2 rounded-full border border-[#F7D7A8]/65 opacity-80 animate-ping [animation-duration:2.6s]" />
                  <div className="flex flex-col items-center leading-none">
                    <Heart className="mb-0.5 h-3.5 w-3.5 fill-[#090E23]/90 text-[#090E23]" />
                    <span className="font-serif text-[11px] font-bold tracking-wider">
                      VS·LH
                    </span>
                  </div>
                </div>
              </motion.div>

              <div className="absolute inset-x-0 bottom-3.5 text-center">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F0C2A8]/30 bg-[#0B1026]/80 px-4 py-1 text-xs font-medium text-rose-deep">
                  {t.tapSeal}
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
            className="btn-shimmer relative z-20 mt-5 inline-flex min-h-[46px] items-center gap-2 rounded-full bg-rose-deep px-7 py-3 text-sm font-semibold text-cream shadow-[0_0_28px_-4px_rgba(240,194,168,0.65)] transition hover:bg-[#f7d0ba] active:scale-[0.98] sm:mt-7"
          >
            <Heart className="h-4 w-4 fill-cream/85" />
            <span>{t.openBtn}</span>
          </motion.button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
