"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

export default function WeddingRings3DCanvas() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const width = container.clientWidth || 340;
    const height = container.clientHeight || 290;

    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    camera.position.set(0, 0.15, 6.2);

    // Warm Luxury Jewelry Studio Lighting (lightweight, zero shadow-maps)
    const ambient = new THREE.AmbientLight(0xfff5ee, 1.4);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffe6d5, 2.8);
    keyLight.position.set(4, 5, 5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xf6b8c6, 2.2);
    rimLight.position.set(-5, 2, -3);
    scene.add(rimLight);

    const sparkleLight = new THREE.PointLight(0xfff1dc, 3.2, 16);
    sparkleLight.position.set(0, 2.2, 3.4);
    scene.add(sparkleLight);

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // 1. Two Interlocking Wedding Rings (Rose Gold & Champagne Gold)
    const ringGeo = new THREE.TorusGeometry(0.95, 0.115, 28, 72);

    const roseGoldMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#e8a89f"),
      metalness: 0.92,
      roughness: 0.18,
      emissive: new THREE.Color("#5a272f"),
      emissiveIntensity: 0.16,
    });

    const champagneGoldMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#eed3a9"),
      metalness: 0.9,
      roughness: 0.2,
      emissive: new THREE.Color("#533b1d"),
      emissiveIntensity: 0.14,
    });

    const groomRing = new THREE.Mesh(ringGeo, champagneGoldMat);
    groomRing.position.set(-0.48, -0.05, 0.06);
    groomRing.rotation.set(0.42, 0.48, -0.25);
    rootGroup.add(groomRing);

    const brideRingGroup = new THREE.Group();
    brideRingGroup.position.set(0.48, 0.06, -0.04);
    brideRingGroup.rotation.set(-0.36, -0.52, 0.28);
    rootGroup.add(brideRingGroup);

    const brideRing = new THREE.Mesh(ringGeo, roseGoldMat);
    brideRingGroup.add(brideRing);

    // Solitaire Diamond on Bride's Ring
    const diamondGeo = new THREE.OctahedronGeometry(0.22, 1);
    const diamondMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#ffffff"),
      metalness: 0.15,
      roughness: 0.04,
      emissive: new THREE.Color("#ffeef4"),
      emissiveIntensity: 0.45,
    });
    const diamond = new THREE.Mesh(diamondGeo, diamondMat);
    diamond.position.set(0, 1.07, 0);
    diamond.scale.set(1, 0.85, 1);
    brideRingGroup.add(diamond);

    // Subtle Prong Crown under Diamond
    const crownGeo = new THREE.CylinderGeometry(0.14, 0.08, 0.15, 8);
    const crown = new THREE.Mesh(crownGeo, roseGoldMat);
    crown.position.set(0, 0.97, 0);
    brideRingGroup.add(crown);

    // 2. Parametric 3D Heart Stardust Constellation orbiting the rings
    const particleCount = width < 480 ? 220 : 320;
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const palette = [
      new THREE.Color("#f4c2cd"),
      new THREE.Color("#e89aa9"),
      new THREE.Color("#f0d0a0"),
      new THREE.Color("#fff6ec"),
      new THREE.Color("#cfe2d6"),
    ];

    for (let i = 0; i < particleCount; i += 1) {
      const t = (i / particleCount) * Math.PI * 2;
      // Classic 3D heart curve scaled delicately around the rings
      const hx = 16 * Math.pow(Math.sin(t), 3);
      const hy =
        13 * Math.cos(t) -
        5 * Math.cos(2 * t) -
        2 * Math.cos(3 * t) -
        Math.cos(4 * t);

      const spread = i % 3 === 0 ? 0.24 : 0.12;
      const scale = 0.115;
      positions[i * 3] = hx * scale + (Math.random() - 0.5) * spread;
      positions[i * 3 + 1] = hy * scale + 0.15 + (Math.random() - 0.5) * spread;
      positions[i * 3 + 2] =
        Math.sin(t * 2) * 0.48 + (Math.random() - 0.5) * 0.42;

      const c = palette[i % palette.length];
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    const particlesGeo = new THREE.BufferGeometry();
    particlesGeo.setAttribute(
      "position",
      new THREE.BufferAttribute(positions, 3)
    );
    particlesGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    const particlesMat = new THREE.PointsMaterial({
      size: 0.068,
      vertexColors: true,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const heartCloud = new THREE.Points(particlesGeo, particlesMat);
    rootGroup.add(heartCloud);

    // Interactive Drag Rotation with Smooth Inertia (Mouse & Touch)
    let isDragging = false;
    let prevX = 0;
    let prevY = 0;
    let velX = 0;
    let velY = 0;
    let targetRotX = 0.08;
    let targetRotY = 0;

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      prevX = e.clientX;
      prevY = e.clientY;
      (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - prevX;
      const dy = e.clientY - prevY;
      prevX = e.clientX;
      prevY = e.clientY;
      velY = dx * 0.0085;
      velX = dy * 0.0065;
      targetRotY += velY;
      targetRotX = Math.max(-0.75, Math.min(0.75, targetRotX + velX));
    };

    const onPointerUp = () => {
      isDragging = false;
    };

    const canvasEl = renderer.domElement;
    canvasEl.style.touchAction = "pan-y";
    canvasEl.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);

    // Auto-pause rendering when scrolled offscreen for battery & 60fps scroll
    let isVisible = true;
    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    observer.observe(container);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 340;
      const h = container.clientHeight || 290;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", handleResize);

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      if (!isVisible || document.hidden) return;

      const t = clock.getElapsedTime();

      if (!isDragging) {
        if (!prefersReduced) {
          targetRotY += 0.0045;
        }
        targetRotY += velY;
        targetRotX = Math.max(-0.75, Math.min(0.75, targetRotX + velX));
        velX *= 0.92;
        velY *= 0.92;
      }

      rootGroup.rotation.y += (targetRotY - rootGroup.rotation.y) * 0.1;
      rootGroup.rotation.x += (targetRotX - rootGroup.rotation.x) * 0.1;

      if (!prefersReduced) {
        rootGroup.position.y = Math.sin(t * 1.4) * 0.08;
        diamond.rotation.y = t * 0.9;
        heartCloud.rotation.z = Math.sin(t * 0.55) * 0.06;
        sparkleLight.position.x = Math.sin(t * 1.1) * 2.6;
        sparkleLight.position.y = 1.6 + Math.cos(t * 0.9) * 0.8;
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener("resize", handleResize);
      canvasEl.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);

      ringGeo.dispose();
      roseGoldMat.dispose();
      champagneGoldMat.dispose();
      diamondGeo.dispose();
      diamondMat.dispose();
      crownGeo.dispose();
      particlesGeo.dispose();
      particlesMat.dispose();
      renderer.dispose();
    };
  }, []);

  if (webglFailed) {
    return (
      <div className="flex h-full w-full items-center justify-center text-center text-xs text-ink-soft">
        Văn Sơn &amp; Lan Hương · 17.01.2027
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="h-[270px] w-full cursor-grab active:cursor-grabbing sm:h-[320px]"
      aria-label="Mô hình 3D cặp nhẫn cưới vàng hồng và trái tim ánh sáng — kéo để xoay 360 độ"
    />
  );
}
