"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useMotionTemplate, useMotionValue, useSpring } from "motion/react";

interface TiltFoilCardProps {
  children: React.ReactNode;
  className?: string;
  maxTilt?: number;
  foilShapeClass?: string;
}

export function TiltFoilCard({
  children,
  className = "",
  maxTilt = 9,
  foilShapeClass = "rounded-3xl",
}: TiltFoilCardProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const rawGlareX = useMotionValue(50);
  const rawGlareY = useMotionValue(35);
  const rawGlareOpacity = useMotionValue(0.18);

  const springConfig = { stiffness: 180, damping: 22, mass: 0.5 };
  const rotateX = useSpring(rawRotateX, springConfig);
  const rotateY = useSpring(rawRotateY, springConfig);
  const glareX = useSpring(rawGlareX, springConfig);
  const glareY = useSpring(rawGlareY, springConfig);
  const glareOpacity = useSpring(rawGlareOpacity, { stiffness: 160, damping: 24 });

  const foilBackground = useMotionTemplate`radial-gradient(circle at ${glareX}% ${glareY}%, rgba(255, 246, 232, 0.52) 0%, rgba(244, 198, 208, 0.24) 28%, rgba(216, 146, 158, 0.06) 55%, transparent 75%)`;

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    setReducedMotion(prefersReduced);
    if (prefersReduced) return;

    // Gentle gyroscope tilt on mobile devices (when browser grants passive orientation)
    const handleOrientation = (e: DeviceOrientationEvent) => {
      if (e.gamma === null || e.beta === null) return;
      const clampedGamma = Math.max(-25, Math.min(25, e.gamma));
      const clampedBeta = Math.max(-25, Math.min(25, e.beta - 45));
      rawRotateY.set((clampedGamma / 25) * (maxTilt * 0.75));
      rawRotateX.set((-clampedBeta / 25) * (maxTilt * 0.65));
      rawGlareX.set(50 + (clampedGamma / 25) * 35);
      rawGlareY.set(50 + (clampedBeta / 25) * 30);
      rawGlareOpacity.set(0.32);
    };

    window.addEventListener("deviceorientation", handleOrientation, {
      passive: true,
    });
    return () => window.removeEventListener("deviceorientation", handleOrientation);
  }, [maxTilt, rawGlareOpacity, rawGlareX, rawGlareY, rawRotateX, rawRotateY]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reducedMotion || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;

    rawRotateY.set((px - 0.5) * maxTilt * 2);
    rawRotateX.set((0.5 - py) * maxTilt * 2);
    rawGlareX.set(px * 100);
    rawGlareY.set(py * 100);
    rawGlareOpacity.set(0.55);
  };

  const handleMouseLeave = () => {
    rawRotateX.set(0);
    rawRotateY.set(0);
    rawGlareX.set(50);
    rawGlareY.set(35);
    rawGlareOpacity.set(0.18);
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ perspective: 1100 }}
      className={className}
    >
      <motion.div
        style={
          reducedMotion
            ? undefined
            : {
                rotateX,
                rotateY,
                transformStyle: "preserve-3d",
              }
        }
        className="relative will-change-transform"
      >
        {children}

        {/* Rose-Gold Holographic Foil Shimmer Overlay */}
        {!reducedMotion && (
          <motion.div
            aria-hidden="true"
            style={{
              background: foilBackground,
              opacity: glareOpacity,
            }}
            className={`pointer-events-none absolute inset-0 z-20 mix-blend-soft-light ${foilShapeClass}`}
          />
        )}
      </motion.div>
    </div>
  );
}
