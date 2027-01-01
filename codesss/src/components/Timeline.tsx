"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { SCENES, SCENE_MS, TOTAL_MS } from "./scenes";
import Fireworks from "./Fireworks";
import Mark from "./Mark";

type Props = {
  byName: string;
  onFinish: () => void;
  onSkip: () => void;
};

const clock = (ms: number) => {
  const s = Math.floor(ms / 1000);
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
};

export default function Timeline({ byName, onFinish, onSkip }: Props) {
  const [elapsed, setElapsed] = useState(0);
  const [finale, setFinale] = useState(false);
  const [reduce, setReduce] = useState(false);
  const startRef = useRef(0);
  const touchX = useRef<number | null>(null);

  useEffect(() => {
    setReduce(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  useEffect(() => {
    startRef.current = performance.now();
    const id = window.setInterval(() => {
      const t = performance.now() - startRef.current;
      if (t >= TOTAL_MS) {
        setElapsed(TOTAL_MS);
        window.clearInterval(id);
        setFinale(true);
      } else {
        setElapsed(t);
      }
    }, 100);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (!finale) return;
    const t = window.setTimeout(onFinish, 4400);
    return () => window.clearTimeout(t);
  }, [finale, onFinish]);

  const index = Math.min(SCENES.length - 1, Math.floor(elapsed / SCENE_MS));
  const scene = SCENES[index];
  const progress = Math.min(1, elapsed / TOTAL_MS);

  /** Manual navigation: re-anchors the clock so automation continues from here. */
  const jumpTo = useCallback((target: number) => {
    const next = Math.max(0, Math.min(SCENES.length - 1, target));
    startRef.current = performance.now() - next * SCENE_MS;
    setElapsed(next * SCENE_MS);
  }, []);

  const prev = useCallback(() => jumpTo(index - 1), [jumpTo, index]);
  const next = useCallback(() => jumpTo(index + 1), [jumpTo, index]);

  const onTouchStart = (e: React.TouchEvent) => {
    if ((e.target as HTMLElement).closest("button")) return;
    touchX.current = e.changedTouches[0].clientX;
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchX.current;
    touchX.current = null;
    if (Math.abs(dx) < 48) return;
    if (dx < 0) next();
    else prev();
  };

  const ctrlBtn =
    "label rounded-full border border-cream/25 bg-ink/60 px-4 py-2.5 text-cream/85 backdrop-blur-sm transition hover:border-gold hover:bg-gold/15 hover:text-cream focus:outline-none focus-visible:ring-2 focus-visible:ring-gold disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:border-cream/25 disabled:hover:bg-ink/60";

  return (
    <div
      className="fixed inset-0 overflow-hidden bg-ink"
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      {/* ---------- photographic field ---------- */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(165deg,#0b211a 0%,#14503b 45%,#06120e 100%)",
        }}
      >
        {SCENES.map((s, i) => (
          <div
            key={s.n}
            className="absolute inset-0 transition-opacity duration-[1400ms] ease-out"
            style={{ opacity: i === index ? 1 : 0 }}
          >
            <img
              src={s.photo}
              alt=""
              aria-hidden
              loading={i < 3 ? "eager" : "lazy"}
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
              className="h-full w-full object-cover"
              style={{
                objectPosition: s.pos ?? "center",
                transform: i === index ? "scale(1.13)" : "scale(1.04)",
                transition:
                  i === index && !reduce ? "transform 6800ms linear" : "none",
              }}
            />
          </div>
        ))}
      </div>

      {/* ---------- scrims ---------- */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink via-ink/55 to-ink/25" />
      <div className="pointer-events-none absolute inset-y-0 left-0 hidden w-[64%] bg-gradient-to-r from-ink via-ink/60 to-transparent md:block" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-ink/85 to-transparent" />

      {/* ---------- progress ---------- */}
      <div className="absolute inset-x-0 top-0 z-20 h-[3px] bg-cream/10">
        <div
          className="h-full origin-left bg-gradient-to-r from-gold via-goldlt to-gold"
          style={{
            transform: `scaleX(${progress})`,
            transition: "transform 140ms linear",
          }}
        />
      </div>

      {/* ---------- tap areas (mobile) ---------- */}
      <button
        aria-label="Previous scene"
        onClick={prev}
        disabled={index === 0}
        className="absolute bottom-32 left-0 top-24 z-10 w-[32%] cursor-w-resize disabled:cursor-default md:hidden"
      />
      <button
        aria-label="Next scene"
        onClick={next}
        disabled={index === SCENES.length - 1}
        className="absolute bottom-32 right-0 top-24 z-10 w-[32%] cursor-e-resize disabled:cursor-default md:hidden"
      />

      {/* ---------- header ---------- */}
      <div className="absolute inset-x-0 top-0 z-20 flex items-start justify-between gap-3 px-4 pt-4 md:pl-[128px] md:pr-8 md:pt-5">
        <div className="flex min-w-0 items-start gap-3">
          <Mark className="mt-0.5 h-9 w-auto shrink-0 rounded shadow-[0_6px_18px_-8px_rgba(0,0,0,0.9)] md:h-10" />
          <div className="min-w-0">
            <p className="label text-gold/85">
              2026 <span className="text-sage">→</span> 2027
              <span className="tnum ml-2 text-cream/70">{clock(elapsed)}</span>
            </p>
            <p className="mt-1 truncate font-display text-[13px] italic text-cream/70">
              {byName ? `a passage kept for ${byName}` : "a passage kept"}
            </p>
            <div className="mt-3 flex gap-[3px] md:hidden">
              {SCENES.map((s, i) => (
                <span
                  key={s.n}
                  className="h-[2px] flex-1 rounded-full transition-colors duration-500"
                  style={{
                    background:
                      i <= index ? "var(--color-gold)" : "rgba(244,235,220,.22)",
                  }}
                />
              ))}
            </div>
          </div>
        </div>
        <button
          onClick={onSkip}
          className="label relative z-30 shrink-0 rounded-full border border-gold/40 bg-ink/50 px-3.5 py-2 text-cream/80 backdrop-blur-sm transition hover:border-gold hover:bg-gold/15 hover:text-cream focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
        >
          Skip to Wish
        </button>
      </div>

      {/* ---------- spine rail (desktop) ---------- */}
      <aside className="absolute inset-y-0 left-0 z-10 hidden w-[104px] flex-col items-center justify-between border-r border-gold/25 py-6 md:flex">
        <span className="label text-cream/45">Scene</span>
        <div className="flex flex-col items-center gap-3">
          <span className="label text-cream/55">2026</span>
          <div className="relative flex h-56 w-full flex-col items-center justify-between">
            <span className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-gradient-to-b from-cream/10 via-gold/40 to-cream/10" />
            {SCENES.map((s, i) => (
              <span
                key={s.n}
                className="relative block h-[2px] rounded-full transition-all duration-500"
                style={{
                  width: i === index ? 26 : i < index ? 14 : 8,
                  background:
                    i === index
                      ? "var(--color-goldlt)"
                      : i < index
                        ? "var(--color-gold)"
                        : "rgba(244,235,220,.3)",
                  boxShadow:
                    i === index ? "0 0 12px rgba(239,215,154,.85)" : "none",
                }}
              />
            ))}
          </div>
          <span className="label text-gold">2027</span>
        </div>
        <div className="text-center">
          <p className="tnum font-display text-2xl text-cream">
            {clock(elapsed)}
          </p>
          <p className="label mt-1 text-sage/70">/ 01:00</p>
        </div>
      </aside>

      {/* ---------- caption ---------- */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 px-5 pb-24 md:bottom-auto md:top-1/2 md:max-w-[58ch] md:-translate-y-1/2 md:px-0 md:pb-0 md:pl-[144px] md:pr-10">
        <AnimatePresence mode="wait">
          <motion.figure
            key={scene.n}
            initial={{ opacity: 0, y: 22, filter: "blur(10px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -14, filter: "blur(8px)" }}
            transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
          >
            <figcaption className="flex items-baseline justify-between gap-4 border-b border-gold/25 pb-2">
              <span className="label text-gold">
                Scene {scene.n} · {scene.label}
              </span>
              <span className="label tnum text-sage/70">
                {clock(index * SCENE_MS)} — {clock((index + 1) * SCENE_MS)}
              </span>
            </figcaption>
            <p className="display mt-4 text-[clamp(1.45rem,3.3vw,2.6rem)] font-light italic leading-[1.18] text-cream [text-wrap:balance]">
              {scene.en}
            </p>
            {scene.ml && (
              <>
                <div className="mt-4 h-px w-20 bg-gold/50" />
                <p className="ml mt-3 text-[clamp(0.98rem,1.7vw,1.2rem)] text-cream2/90">
                  {scene.ml}
                </p>
              </>
            )}
            <p className="label mt-5 text-sage/55">Photograph · Unsplash</p>
          </motion.figure>
        </AnimatePresence>
      </div>

      {/* ---------- manual controls ---------- */}
      <div className="absolute bottom-5 left-1/2 z-30 flex -translate-x-1/2 items-center gap-2 md:bottom-7 md:left-auto md:right-8 md:translate-x-0">
        <button
          onClick={prev}
          disabled={index === 0}
          className={ctrlBtn}
          aria-label="Previous scene"
        >
          ‹ Prev
        </button>
        <span className="label tnum rounded-full border border-gold/35 bg-ink/60 px-3 py-2.5 text-goldlt backdrop-blur-sm">
          {String(index + 1).padStart(2, "0")} / {SCENES.length}
        </span>
        <button
          onClick={next}
          disabled={index === SCENES.length - 1}
          className={ctrlBtn}
          aria-label="Next scene"
        >
          Next ›
        </button>
      </div>

      {/* ---------- finale ---------- */}
      <AnimatePresence>
        {finale && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6 }}
            className="absolute inset-0 z-40 flex flex-col items-center justify-center bg-ink/80 px-6 text-center backdrop-blur-[3px]"
          >
            <Fireworks active={finale} />
            <motion.p
              initial={{ scale: 0.86, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
              className="display relative text-[clamp(4.5rem,20vw,13rem)] font-black leading-none"
              style={{
                background:
                  "linear-gradient(160deg,#efd79a 0%,#c79a3c 45%,#f4ebdc 75%,#c79a3c 100%)",
                WebkitBackgroundClip: "text",
                backgroundClip: "text",
                color: "transparent",
              }}
            >
              2027
            </motion.p>
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.7 }}
              className="display mt-3 max-w-[26ch] text-[clamp(1.1rem,2.4vw,1.6rem)] italic text-cream"
            >
              Step forward into 2027—carrying the warmth forward.
            </motion.p>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.9, duration: 0.7 }}
              className="ml mt-3 text-[clamp(1rem,2vw,1.25rem)] text-goldlt"
            >
              പുതിയ വർഷത്തിലേക്ക് സ്വാഗതം!
            </motion.p>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.4, duration: 0.7 }}
              className="label mt-8 text-sage"
            >
              Opening the Wishing Studio
              <span className="sweep ml-1 inline-block">···</span>
            </motion.p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
