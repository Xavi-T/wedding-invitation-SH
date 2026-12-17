"use client";

import { motion, useScroll, useSpring, useTransform } from "motion/react";

/**
 * Dải lụa ánh sáng & họa tiết uốn lượn nhẹ theo nhịp cuộn trang ("rồng bay phượng múa" bản Pastel Hàn Quốc).
 * Thuần SVG GPU-composited, không chặn thao tác chạm, cực nhẹ trên di động.
 */
export function GlowingRibbonOverlay() {
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 75,
    damping: 22,
    restDelta: 0.001,
  });

  const leftPathLength = useTransform(smoothProgress, [0, 0.95], [0.06, 1]);
  const rightPathLength = useTransform(smoothProgress, [0.04, 1], [0.04, 1]);
  const topBarScaleX = useTransform(smoothProgress, [0, 1], [0, 1]);

  return (
    <>
      {/* Top Rose-Gold Scroll Progress Silk Thread */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX: topBarScaleX }}
        className="pointer-events-none fixed inset-x-0 top-0 z-40 h-[3px] origin-left bg-gradient-to-r from-[#F4CFD7] via-[#D8929E] to-[#E9C39A]"
      />

      {/* Ethereal Flowing Silk Ribbons (Left & Right Background) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden opacity-60 sm:opacity-80"
      >
        {/* Left Flowing Ribbon */}
        <svg
          viewBox="0 0 180 1000"
          fill="none"
          preserveAspectRatio="none"
          className="absolute top-0 -left-8 h-full w-28 sm:left-0 sm:w-44"
        >
          <defs>
            <linearGradient id="silkLeft" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#F5CDD6" stopOpacity="0.15" />
              <stop offset="40%" stopColor="#D8929E" stopOpacity="0.65" />
              <stop offset="75%" stopColor="#E6BE94" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#8CA896" stopOpacity="0.25" />
            </linearGradient>
          </defs>
          <motion.path
            d="M 30 0 C 125 140, -10 280, 90 420 C 175 540, 15 680, 95 820 C 140 900, 60 960, 45 1000"
            stroke="url(#silkLeft)"
            strokeWidth="2.4"
            strokeLinecap="round"
            style={{ pathLength: leftPathLength }}
          />
          <motion.path
            d="M 55 0 C 10 170, 145 310, 45 460 C -15 560, 130 710, 50 860 C 15 925, 75 970, 90 1000"
            stroke="url(#silkLeft)"
            strokeWidth="1.2"
            strokeDasharray="4 6"
            strokeLinecap="round"
            style={{ pathLength: leftPathLength }}
          />
        </svg>

        {/* Right Flowing Ribbon */}
        <svg
          viewBox="0 0 180 1000"
          fill="none"
          preserveAspectRatio="none"
          className="absolute top-0 -right-8 h-full w-28 sm:right-0 sm:w-44"
        >
          <defs>
            <linearGradient id="silkRight" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#E6BE94" stopOpacity="0.2" />
              <stop offset="35%" stopColor="#D8929E" stopOpacity="0.6" />
              <stop offset="70%" stopColor="#8CA896" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#F5CDD6" stopOpacity="0.2" />
            </linearGradient>
          </defs>
          <motion.path
            d="M 150 0 C 55 150, 190 300, 90 440 C 10 560, 165 700, 85 840 C 45 910, 120 960, 135 1000"
            stroke="url(#silkRight)"
            strokeWidth="2.4"
            strokeLinecap="round"
            style={{ pathLength: rightPathLength }}
          />
          <motion.path
            d="M 125 0 C 170 180, 35 320, 135 470 C 185 570, 50 720, 130 870 C 165 935, 105 975, 95 1000"
            stroke="url(#silkRight)"
            strokeWidth="1.2"
            strokeDasharray="3 7"
            strokeLinecap="round"
            style={{ pathLength: rightPathLength }}
          />
        </svg>
      </div>
    </>
  );
}
