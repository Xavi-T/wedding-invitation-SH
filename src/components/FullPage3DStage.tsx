"use client";

import { useEffect, useRef } from "react";

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

interface Particle3D {
  x: number;
  y: number;
  z: number;
  targets: [Vec3, Vec3, Vec3, Vec3, Vec3];
  baseSize: number;
  phase: number;
  twinkleSpeed: number;
  kind: "orb" | "star";
  color: string;
  glowColor: string;
  strand: number;
}

interface BgStar {
  x: number;
  y: number;
  r: number;
  phase: number;
  speed: number;
  color: string;
}

const STAR_PALETTE = [
  { color: "#FFF8EC", glow: "rgba(255, 248, 236, 0.32)" }, // Starlight White
  { color: "#F7D7A8", glow: "rgba(247, 215, 168, 0.34)" }, // Champagne Gold
  { color: "#F3B5C6", glow: "rgba(243, 181, 198, 0.32)" }, // Rose Nebula
  { color: "#B5DCFA", glow: "rgba(181, 220, 250, 0.30)" }, // Sirius Blue
  { color: "#D4C2FA", glow: "rgba(212, 194, 250, 0.28)" }, // Orion Violet
  { color: "#9CE0CE", glow: "rgba(156, 224, 206, 0.26)" }, // Aurora Mint
];

function smoothstep(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

function buildParticles(count: number, scaleUnit: number): Particle3D[] {
  const list: Particle3D[] = [];

  for (let i = 0; i < count; i += 1) {
    const ratio = i / count;
    const angle = ratio * Math.PI * 2;
    const strand = i % 2;
    const paletteItem = STAR_PALETTE[i % STAR_PALETTE.length];

    // Stage 0 (Hero): 3D Saturn Rings & Orbital Star Halo
    const ringRadius =
      i % 5 === 0
        ? scaleUnit * (0.98 + (i % 7) * 0.08)
        : scaleUnit * (strand === 0 ? 0.78 : 0.98);
    const haloAngle = angle * (strand === 0 ? 1 : 1.5);
    const t0: Vec3 = {
      x: Math.cos(haloAngle) * ringRadius,
      y:
        Math.sin(haloAngle) * ringRadius * (strand === 0 ? 0.36 : 0.58) +
        (strand === 0 ? -scaleUnit * 0.06 : scaleUnit * 0.06),
      z: Math.sin(haloAngle) * ringRadius * 0.75,
    };

    // Stage 1 (Couple): 3D Starlight Heart Constellation
    const ht = ratio * Math.PI * 2;
    const hx = 16 * Math.pow(Math.sin(ht), 3);
    const hy = -(
      13 * Math.cos(ht) -
      5 * Math.cos(2 * ht) -
      2 * Math.cos(3 * ht) -
      Math.cos(4 * ht)
    );
    const heartDepthLayer = ((i % 5) - 2) * 0.14;
    const heartScale = (scaleUnit / 21) * (1 - Math.abs(heartDepthLayer) * 0.35);
    const t1: Vec3 = {
      x: hx * heartScale,
      y: hy * heartScale - scaleUnit * 0.04,
      z:
        Math.sin(ht * 2) * scaleUnit * 0.24 +
        heartDepthLayer * scaleUnit * 0.9,
    };

    // Stage 2 (Love Story): 3D Milky Way Double-Helix Star Ribbon
    const turns = 3.2;
    const helixAngle = ratio * Math.PI * 2 * turns + (strand === 1 ? Math.PI : 0);
    const helixRadius = scaleUnit * (0.58 + Math.sin(ratio * Math.PI) * 0.28);
    const t2: Vec3 = {
      x: Math.cos(helixAngle) * helixRadius,
      y: (ratio - 0.5) * scaleUnit * 2.15,
      z: Math.sin(helixAngle) * helixRadius,
    };

    // Stage 3 (Events & 3D Gallery): 3D Spiral Galaxy Vortex
    const arm = i % 3;
    const armOffset = (arm * Math.PI * 2) / 3;
    const spiralRadius = scaleUnit * (0.2 + Math.pow(ratio, 0.72) * 1.05);
    const spiralAngle = ratio * Math.PI * 4.5 + armOffset;
    const t3: Vec3 = {
      x: Math.cos(spiralAngle) * spiralRadius,
      y: Math.sin(spiralAngle) * spiralRadius * 0.44 + ((i % 9) - 4) * 5,
      z: Math.sin(spiralAngle) * spiralRadius * 0.85,
    };

    // Stage 4 (RSVP, Guestbook & Footer): 3D Celestial Star Sphere
    const phi = Math.acos(1 - 2 * ((i + 0.5) / count));
    const theta = Math.PI * (1 + Math.sqrt(5)) * i;
    const sphereR = scaleUnit * (0.74 + Math.sin(phi * 5) * 0.2);
    const t4: Vec3 = {
      x: sphereR * Math.sin(phi) * Math.cos(theta),
      y: sphereR * Math.cos(phi),
      z: sphereR * Math.sin(phi) * Math.sin(theta),
    };

    const kind: Particle3D["kind"] = i % 3 === 0 ? "star" : "orb";

    list.push({
      x: t0.x,
      y: t0.y,
      z: t0.z,
      targets: [t0, t1, t2, t3, t4],
      baseSize: kind === "star" ? 2.2 + (i % 3) * 0.75 : 1.7 + (i % 3) * 0.75,
      phase: (i * 1.37) % (Math.PI * 2),
      twinkleSpeed: 0.028 + (i % 5) * 0.009,
      kind,
      color: paletteItem.color,
      glowColor: paletteItem.glow,
      strand,
    });
  }

  return list;
}

function buildBackgroundStars(width: number, height: number, count: number): BgStar[] {
  const colors = ["#FFF9EE", "#F7D7A8", "#B5DCFA", "#F3B5C6"];
  return Array.from({ length: count }, (_, i) => ({
    x: Math.random() * width,
    y: Math.random() * height,
    r: 0.7 + (i % 3) * 0.45,
    phase: Math.random() * Math.PI * 2,
    speed: 0.018 + Math.random() * 0.025,
    color: colors[i % colors.length],
  }));
}

export function FullPage3DStage() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let maxScroll = Math.max(
      1,
      document.documentElement.scrollHeight - height
    );

    canvas.width = width;
    canvas.height = height;

    const isMobile = width < 640;
    const count = isMobile ? 88 : 138;
    const scaleUnit = Math.min(width, height) * (isMobile ? 0.56 : 0.48);

    let particles = buildParticles(count, scaleUnit);
    let bgStars = buildBackgroundStars(width, height, isMobile ? 45 : 85);

    let pointerX = 0;
    let pointerY = 0;
    let camRotX = 0;
    let camRotY = 0;
    let autoSpinY = 0;

    let scrollProgress = Math.max(0, Math.min(1, window.scrollY / maxScroll));
    let smoothScrollProgress = scrollProgress;
    let lastScrollY = window.scrollY;
    let scrollVelocity = 0;

    const handleScroll = () => {
      const currentY = window.scrollY;
      scrollVelocity = Math.max(-40, Math.min(40, currentY - lastScrollY));
      lastScrollY = currentY;
      scrollProgress = Math.max(0, Math.min(1, currentY / maxScroll));
    };

    const handlePointerMove = (e: PointerEvent) => {
      pointerX = (e.clientX / Math.max(1, width) - 0.5) * 2;
      pointerY = (e.clientY / Math.max(1, height) - 0.5) * 2;
    };

    const recalcBounds = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      maxScroll = Math.max(1, document.documentElement.scrollHeight - height);
      canvas.width = width;
      canvas.height = height;
      const nextMobile = width < 640;
      const nextScale = Math.min(width, height) * (nextMobile ? 0.56 : 0.48);
      particles = buildParticles(nextMobile ? 88 : 138, nextScale);
      bgStars = buildBackgroundStars(width, height, nextMobile ? 45 : 85);
    };

    const resizeObserver = new ResizeObserver(() => {
      maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
    });
    resizeObserver.observe(document.body);

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("resize", recalcBounds);

    const sxArr = new Float32Array(200);
    const syArr = new Float32Array(200);
    const scArr = new Float32Array(200);

    let tick = 0;
    let rafId = 0;

    const render = () => {
      rafId = requestAnimationFrame(render);
      if (document.hidden) return;

      tick += 1;
      ctx.clearRect(0, 0, width, height);

      // 1. Distant twinkling astronomical starfield
      for (let i = 0; i < bgStars.length; i += 1) {
        const s = bgStars[i];
        ctx.globalAlpha = 0.22 + 0.55 * Math.abs(Math.sin(tick * s.speed + s.phase));
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. Smooth 3D Constellation Morphing across scroll
      smoothScrollProgress += (scrollProgress - smoothScrollProgress) * 0.075;
      scrollVelocity *= 0.88;

      const stageFloat = smoothScrollProgress * 4;
      const stageA = Math.min(3, Math.floor(stageFloat));
      const stageB = Math.min(4, stageA + 1);
      const blend = smoothstep(stageFloat - stageA);

      autoSpinY += 0.004 + Math.abs(scrollVelocity) * 0.0006;
      camRotY += (autoSpinY + pointerX * 0.42 - camRotY) * 0.07;
      camRotX +=
        (pointerY * 0.28 + Math.sin(tick * 0.008) * 0.09 - camRotX) * 0.07;

      const cosY = Math.cos(camRotY);
      const sinY = Math.sin(camRotY);
      const cosX = Math.cos(camRotX);
      const sinX = Math.sin(camRotX);

      const fov = Math.max(520, Math.min(width, height) * 1.15);
      const cx = width * 0.5;
      const cy = height * 0.5;
      const len = particles.length;

      for (let i = 0; i < len; i += 1) {
        const p = particles[i];
        const a = p.targets[stageA];
        const b = p.targets[stageB];

        const waveX = Math.sin(tick * 0.015 + p.phase) * 7;
        const waveY = Math.cos(tick * 0.013 + p.phase) * 7;
        const waveZ = Math.sin(tick * 0.011 + p.phase * 1.3) * 8;

        const tx = a.x + (b.x - a.x) * blend + waveX;
        const ty = a.y + (b.y - a.y) * blend + waveY;
        const tz = a.z + (b.z - a.z) * blend + waveZ;

        p.x += (tx - p.x) * 0.095;
        p.y += (ty - p.y) * 0.095;
        p.z += (tz - p.z) * 0.095;

        const rx = p.x * cosY - p.z * sinY;
        const rz1 = p.x * sinY + p.z * cosY;
        const ry = p.y * cosX - rz1 * sinX;
        const rz = p.y * sinX + rz1 * cosX;

        const depth = fov + rz + 260;
        const scale = fov / Math.max(120, depth);

        sxArr[i] = cx + rx * scale;
        syArr[i] = cy + ry * scale;
        scArr[i] = scale;
      }

      // 3. Batched glowing constellation lines (2 stroke calls total)
      const filamentAlpha =
        stageFloat >= 0.35 && stageFloat <= 3.1 ? 0.34 : 0.2;
      const maxDistSq = (width < 640 ? 84 : 124) ** 2;

      ctx.lineWidth = 1;
      ctx.globalAlpha = filamentAlpha;

      for (let strand = 0; strand <= 1; strand += 1) {
        ctx.strokeStyle = strand === 0 ? "#F3B5C6" : "#F7D7A8";
        ctx.beginPath();
        for (let i = strand; i < len - 2; i += 2) {
          const x1 = sxArr[i];
          const y1 = syArr[i];
          const x2 = sxArr[i + 2];
          const y2 = syArr[i + 2];
          const dx = x1 - x2;
          const dy = y1 - y2;
          if (dx * dx + dy * dy <= maxDistSq) {
            ctx.moveTo(x1, y1);
            ctx.lineTo(x2, y2);
          }
        }
        ctx.stroke();
      }

      // 4. Luminous 3D Stars & Bokeh Orbs
      for (let i = 0; i < len; i += 1) {
        const sx = sxArr[i];
        const sy = syArr[i];
        if (sx < -30 || sx > width + 30 || sy < -30 || sy > height + 30) {
          continue;
        }

        const p = particles[i];
        const scale = scArr[i];
        const twinkle =
          0.62 + 0.38 * Math.sin(tick * p.twinkleSpeed + p.phase);
        const alpha = Math.max(0.24, Math.min(0.98, scale)) * twinkle;
        const size = p.baseSize * scale;

        ctx.globalAlpha = alpha;

        if (p.kind === "star") {
          const r = size * 2.25;
          ctx.fillStyle = p.glowColor;
          ctx.beginPath();
          ctx.arc(sx, sy, size * 2.6, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.moveTo(sx, sy - r);
          ctx.quadraticCurveTo(sx, sy, sx + r, sy);
          ctx.quadraticCurveTo(sx, sy, sx, sy + r);
          ctx.quadraticCurveTo(sx, sy, sx - r, sy);
          ctx.quadraticCurveTo(sx, sy, sx, sy - r);
          ctx.fill();
        } else {
          ctx.fillStyle = p.glowColor;
          ctx.beginPath();
          ctx.arc(sx, sy, size * 2.4, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(sx, sy, size, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.globalAlpha = 1;
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("resize", recalcBounds);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[5] h-full w-full"
    />
  );
}
