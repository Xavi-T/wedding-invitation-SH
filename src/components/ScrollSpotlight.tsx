"use client";

import { motion, useScroll, useSpring, useTransform } from "motion/react";

/**
 * Hiệu ứng ánh đèn sân khấu tiệc cưới chiếu sáng dịu dọc theo quá trình cuộn trang.
 * Dùng radial-gradient thuần + transform GPU (không dùng CSS filter: blur động)
 * nên hoàn toàn không gây lag khi cuộn chuột hay vuốt tay trên điện thoại.
 */
export function ScrollSpotlight() {
  const { scrollYProgress } = useScroll();
  const smooth = useSpring(scrollYProgress, {
    stiffness: 65,
    damping: 22,
    mass: 0.5,
  });

  // Vầng ánh sáng chính uốn lượn nhẹ theo đường chữ S khi cuộn từ đầu đến cuối trang
  const orbX = useTransform(
    smooth,
    [0, 0.25, 0.5, 0.75, 1],
    ["0vw", "16vw", "-15vw", "14vw", "0vw"]
  );
  const orbY = useTransform(
    smooth,
    [0, 0.3, 0.65, 1],
    ["-6vh", "6vh", "-4vh", "5vh"]
  );

  // Vầng đèn phụ đối xứng tạo chiều sâu ánh sáng
  const accentX = useTransform(
    smooth,
    [0, 0.35, 0.7, 1],
    ["-18vw", "14vw", "-12vw", "10vw"]
  );
  const accentY = useTransform(smooth, [0, 0.5, 1], ["14vh", "-10vh", "12vh"]);

  // Luồng sáng chiếu xiên từ trên xuống xoay nhẹ theo nhịp cuộn
  const beamRotate = useTransform(
    smooth,
    [0, 0.33, 0.66, 1],
    [-10, 9, -8, 6]
  );
  const beamX = useTransform(
    smooth,
    [0, 0.33, 0.66, 1],
    ["-8vw", "10vw", "-7vw", "4vw"]
  );

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[2] overflow-hidden"
    >
      {/* Tia đèn sân khấu chiếu chéo dịu nhẹ từ trên xuống */}
      <motion.div
        style={{
          rotate: beamRotate,
          x: beamX,
          transformOrigin: "50% -15%",
          background:
            "conic-gradient(from 168deg at 50% 0%, transparent 0deg, rgba(255, 251, 245, 0.52) 10deg, rgba(253, 232, 212, 0.32) 18deg, transparent 28deg)",
        }}
        className="absolute -top-[18vh] left-1/2 h-[125vh] w-[140vw] -translate-x-1/2 will-change-transform"
      />

      {/* Vầng ánh đèn chính chiếu sáng dọc theo màn hình */}
      <motion.div
        style={{
          x: orbX,
          y: orbY,
          background:
            "radial-gradient(circle, rgba(255, 253, 249, 0.92) 0%, rgba(254, 241, 226, 0.58) 28%, rgba(244, 206, 216, 0.22) 54%, transparent 74%)",
        }}
        className="absolute top-1/2 left-1/2 h-[72vmax] w-[72vmax] -translate-x-1/2 -translate-y-1/2 will-change-transform"
      />

      {/* Vầng sáng champagne phụ tạo độ ấm phản chiếu */}
      <motion.div
        style={{
          x: accentX,
          y: accentY,
          background:
            "radial-gradient(circle, rgba(249, 224, 200, 0.44) 0%, rgba(235, 184, 198, 0.16) 45%, transparent 72%)",
        }}
        className="absolute top-1/2 left-1/2 h-[54vmax] w-[54vmax] -translate-x-1/2 -translate-y-1/2 will-change-transform"
      />
    </div>
  );
}
