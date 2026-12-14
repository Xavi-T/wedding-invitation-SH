"use client";

import { useEffect, useRef } from "react";

interface Petal {
  x: number;
  y: number;
  size: number;
  speedY: number;
  speedX: number;
  swayAmp: number;
  swayFreq: number;
  phase: number;
  rotation: number;
  rotSpeed: number;
  opacity: number;
  color: string;
}

const PETAL_COLORS = [
  "rgba(244, 206, 214, 0.85)",
  "rgba(250, 224, 230, 0.8)",
  "rgba(232, 180, 188, 0.65)",
  "rgba(220, 234, 224, 0.72)",
  "rgba(255, 245, 240, 0.9)",
];

export function FallingPetals() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let width = window.innerWidth;
    let height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const petalCount = width < 640 ? 10 : 22;

    const createPetal = (startRandomY: boolean): Petal => {
      const depth = 0.55 + Math.random() * 0.85;
      return {
        x: Math.random() * width,
        y: startRandomY ? Math.random() * height : -20 - Math.random() * 60,
        size: (5 + Math.random() * 6) * depth,
        speedY: (0.45 + Math.random() * 0.65) * depth,
        speedX: (Math.random() - 0.5) * 0.35,
        swayAmp: 0.4 + Math.random() * 0.9,
        swayFreq: 0.008 + Math.random() * 0.012,
        phase: Math.random() * Math.PI * 2,
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.025,
        opacity: 0.32 + depth * 0.35,
        color: PETAL_COLORS[Math.floor(Math.random() * PETAL_COLORS.length)],
      };
    };

    const petals: Petal[] = Array.from({ length: petalCount }, () =>
      createPetal(true)
    );

    const handleResize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    window.addEventListener("resize", handleResize);

    let rafId = 0;
    let tick = 0;

    const draw = () => {
      if (!document.hidden) {
        tick += 1;
        ctx.clearRect(0, 0, width, height);

        for (let i = 0; i < petals.length; i += 1) {
          const p = petals[i];
          p.y += p.speedY;
          p.x += p.speedX + Math.sin(tick * p.swayFreq + p.phase) * p.swayAmp;
          p.rotation += p.rotSpeed;

          if (p.y > height + 30 || p.x < -40 || p.x > width + 40) {
            petals[i] = createPetal(false);
            continue;
          }

          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);
          ctx.globalAlpha = p.opacity;
          ctx.fillStyle = p.color;

          // Delicate Korean sakura/rose petal silhouette
          ctx.beginPath();
          ctx.moveTo(0, -p.size);
          ctx.bezierCurveTo(
            p.size * 0.9,
            -p.size * 0.55,
            p.size * 0.85,
            p.size * 0.65,
            0,
            p.size
          );
          ctx.bezierCurveTo(
            -p.size * 0.85,
            p.size * 0.65,
            -p.size * 0.9,
            -p.size * 0.55,
            0,
            -p.size
          );
          ctx.fill();
          ctx.restore();
        }
      }

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-20 h-full w-full"
    />
  );
}
