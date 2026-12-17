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

interface Sparkle {
  x: number;
  y: number;
  radius: number;
  speedY: number;
  phase: number;
  twinkleSpeed: number;
  color: string;
}

const PETAL_COLORS = [
  "rgba(244, 206, 214, 0.85)",
  "rgba(250, 224, 230, 0.8)",
  "rgba(232, 180, 188, 0.65)",
  "rgba(220, 234, 224, 0.72)",
  "rgba(255, 245, 240, 0.9)",
];

const SPARKLE_COLORS = [
  "rgba(233, 195, 154, 0.85)",
  "rgba(238, 178, 190, 0.85)",
  "rgba(255, 246, 232, 0.95)",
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

    const petalCount = width < 640 ? 10 : 20;
    const sparkleCount = width < 640 ? 10 : 18;

    const createPetal = (startRandomY: boolean): Petal => {
      const depth = 0.55 + Math.random() * 0.85;
      return {
        x: Math.random() * width,
        y: startRandomY ? Math.random() * height : -20 - Math.random() * 60,
        size: (5 + Math.random() * 5.5) * depth,
        speedY: (0.42 + Math.random() * 0.6) * depth,
        speedX: (Math.random() - 0.5) * 0.35,
        swayAmp: 0.4 + Math.random() * 0.9,
        swayFreq: 0.008 + Math.random() * 0.012,
        phase: Math.random() * Math.PI * 2,
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.025,
        opacity: 0.3 + depth * 0.35,
        color: PETAL_COLORS[Math.floor(Math.random() * PETAL_COLORS.length)],
      };
    };

    const createSparkle = (startRandomY: boolean): Sparkle => ({
      x: Math.random() * width,
      y: startRandomY ? Math.random() * height : height + 10 + Math.random() * 40,
      radius: 1.3 + Math.random() * 1.8,
      speedY: 0.25 + Math.random() * 0.4,
      phase: Math.random() * Math.PI * 2,
      twinkleSpeed: 0.03 + Math.random() * 0.04,
      color: SPARKLE_COLORS[Math.floor(Math.random() * SPARKLE_COLORS.length)],
    });

    const petals: Petal[] = Array.from({ length: petalCount }, () =>
      createPetal(true)
    );
    const sparkles: Sparkle[] = Array.from({ length: sparkleCount }, () =>
      createSparkle(true)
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

        // Twinkling Rose-Gold Stardust floating upward gently
        for (let i = 0; i < sparkles.length; i += 1) {
          const s = sparkles[i];
          s.y -= s.speedY;
          s.x += Math.sin(tick * 0.015 + s.phase) * 0.25;
          if (s.y < -15) {
            sparkles[i] = createSparkle(false);
            continue;
          }

          const alpha = 0.2 + 0.65 * Math.abs(Math.sin(tick * s.twinkleSpeed + s.phase));
          ctx.save();
          ctx.translate(s.x, s.y);
          ctx.globalAlpha = alpha;
          ctx.fillStyle = s.color;

          // 4-point star glint
          const r = s.radius * 2.1;
          ctx.beginPath();
          ctx.moveTo(0, -r);
          ctx.quadraticCurveTo(0, 0, r, 0);
          ctx.quadraticCurveTo(0, 0, 0, r);
          ctx.quadraticCurveTo(0, 0, -r, 0);
          ctx.quadraticCurveTo(0, 0, 0, -r);
          ctx.fill();
          ctx.restore();
        }

        // Floating Pastel Sakura Petals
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
