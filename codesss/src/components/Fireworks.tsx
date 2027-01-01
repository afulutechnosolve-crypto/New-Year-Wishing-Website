"use client";

import { useEffect, useRef } from "react";

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  color: string;
  size: number;
};

const COLORS = ["#efd79a", "#c79a3c", "#1f6b4f", "#f4ebdc", "#8fa097"];

/** Hand-written canvas fireworks: foil gold, forest green, cream sparks. */
export default function Fireworks({ active }: { active: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!active) return;
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    let w = window.innerWidth;
    let h = window.innerHeight;
    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let parts: Particle[] = [];
    let raf = 0;
    let last = performance.now();
    let nextSpawn = performance.now() + 120;
    const endAt = performance.now() + (reduce ? 1200 : 3600);

    const burst = (x: number, y: number, count: number, power: number) => {
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2 + Math.random() * 0.2;
        const sp = power * (0.45 + Math.random() * 0.75);
        parts.push({
          x,
          y,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          life: 0,
          max: 900 + Math.random() * 900,
          color: COLORS[(Math.random() * COLORS.length) | 0],
          size: 1.2 + Math.random() * 2.2,
        });
      }
    };

    burst(w * 0.5, h * 0.44, reduce ? 40 : 130, 5.4);

    const loop = (now: number) => {
      const dt = Math.min(48, now - last);
      last = now;
      ctx.clearRect(0, 0, w, h);

      if (now < endAt && now > nextSpawn) {
        nextSpawn = now + 260 + Math.random() * 320;
        burst(
          w * (0.14 + Math.random() * 0.72),
          h * (0.16 + Math.random() * 0.44),
          60 + Math.random() * 50,
          4.2 + Math.random() * 2.4,
        );
      }

      ctx.globalCompositeOperation = "lighter";
      for (const p of parts) {
        p.life += dt;
        p.vy += 0.0016 * dt;
        p.vx *= 0.9985;
        p.vy *= 0.9985;
        p.x += p.vx * (dt / 16);
        p.y += p.vy * (dt / 16);
        const t = p.life / p.max;
        if (t >= 1) continue;
        const alpha = t < 0.12 ? t / 0.12 : 1 - (t - 0.12) / 0.88;
        ctx.globalAlpha = Math.max(0, alpha);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (1 - t * 0.45), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
      parts = parts.filter((p) => p.life < p.max);

      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, [active]);

  if (!active) return null;
  return (
    <canvas
      ref={ref}
      aria-hidden
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}
