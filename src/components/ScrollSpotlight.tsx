"use client";

import { motion, useScroll, useSpring, useTransform } from "motion/react";

/**
 * Luồng đèn sân khấu thiên văn & ánh tinh vân chiếu sáng dọc theo lúc cuộn trang.
 * Trên nền trời đêm #090E23, tia đèn vàng champagne & ánh trăng hiện rõ rệt, huyền ảo,
 * thuần GPU transform (không dùng filter: blur động) nên giữ mượt 60fps tuyệt đối.
 */
export function ScrollSpotlight() {
  const { scrollYProgress } = useScroll();
  const smooth = useSpring(scrollYProgress, {
    stiffness: 65,
    damping: 22,
    mass: 0.5,
  });

  const orbX = useTransform(
    smooth,
    [0, 0.25, 0.5, 0.75, 1],
    ["0vw", "18vw", "-16vw", "15vw", "0vw"]
  );
  const orbY = useTransform(
    smooth,
    [0, 0.3, 0.65, 1],
    ["-8vh", "7vh", "-5vh", "6vh"]
  );

  const nebulaX = useTransform(
    smooth,
    [0, 0.35, 0.7, 1],
    ["-20vw", "16vw", "-14vw", "12vw"]
  );
  const nebulaY = useTransform(smooth, [0, 0.5, 1], ["16vh", "-12vh", "14vh"]);

  const beamRotate = useTransform(
    smooth,
    [0, 0.33, 0.66, 1],
    [-12, 11, -10, 7]
  );
  const beamX = useTransform(
    smooth,
    [0, 0.33, 0.66, 1],
    ["-10vw", "12vw", "-9vw", "5vw"]
  );

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[2] overflow-hidden"
    >
      {/* Luồng đèn chính chiếu chéo từ đỉnh trời xuống (Volumetric Stage Beam) */}
      <motion.div
        style={{
          rotate: beamRotate,
          x: beamX,
          transformOrigin: "50% -15%",
          background:
            "conic-gradient(from 165deg at 50% 0%, transparent 0deg, rgba(255, 240, 214, 0.20) 9deg, rgba(240, 194, 168, 0.14) 16deg, rgba(168, 194, 245, 0.08) 23deg, transparent 32deg)",
        }}
        className="absolute -top-[16vh] left-1/2 h-[128vh] w-[145vw] -translate-x-1/2 will-change-transform"
      />

      {/* Vầng ánh đèn chính chiếu sáng dọc theo màn hình */}
      <motion.div
        style={{
          x: orbX,
          y: orbY,
          background:
            "radial-gradient(circle, rgba(255, 244, 224, 0.22) 0%, rgba(240, 194, 168, 0.14) 26%, rgba(190, 132, 178, 0.09) 52%, transparent 74%)",
        }}
        className="absolute top-1/2 left-1/2 h-[78vmax] w-[78vmax] -translate-x-1/2 -translate-y-1/2 will-change-transform"
      />

      {/* Đám mây tinh vân hồng-xanh tạo chiều sâu bầu trời đêm thiên văn */}
      <motion.div
        style={{
          x: nebulaX,
          y: nebulaY,
          background:
            "radial-gradient(circle, rgba(142, 118, 214, 0.16) 0%, rgba(116, 184, 206, 0.10) 42%, transparent 72%)",
        }}
        className="absolute top-1/2 left-1/2 h-[64vmax] w-[64vmax] -translate-x-1/2 -translate-y-1/2 will-change-transform"
      />
    </div>
  );
}
