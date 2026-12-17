"use client";

import { motion } from "motion/react";

/**
 * Hiệu ứng xuất hiện chiều sâu mượt 60fps (one-shot GPU transform) — tránh gắn 6 listener
 * scroll liên tục lên các section dài gây cấp phát texture 3D nặng khi lăn chuột.
 */
export function ScrollDepth3D({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0.72, y: 24, scale: 0.985 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: "some" }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
