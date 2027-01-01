"use client";

import { useEffect } from "react";
import { motion, useReducedMotion } from "framer-motion";
import Mark from "./Mark";

type Props = {
  onFinish: () => void;
};

/**
 * A brief, full-screen logo reveal played between submitting a name and the
 * 60-second passage — the doorway into the other world.
 */
export default function LogoIntro({ onFinish }: Props) {
  const reduce = useReducedMotion();

  useEffect(() => {
    const t = window.setTimeout(onFinish, reduce ? 1500 : 3800);
    return () => window.clearTimeout(t);
  }, [onFinish, reduce]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
      onClick={onFinish}
      className="fixed inset-0 z-50 flex cursor-pointer flex-col items-center justify-center overflow-hidden bg-ink px-6 text-center"
    >
      {/* foil glow */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[70vmin] w-[70vmin] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold/12 blur-[110px]" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_80%_at_50%_0%,rgba(20,80,59,0.55),transparent_65%)]" />

      {/* the mark, settling into place */}
      <motion.div
        initial={{ opacity: 0, scale: 0.84, filter: "blur(16px)" }}
        animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
        transition={{ duration: reduce ? 0.4 : 1.15, ease: [0.16, 1, 0.3, 1] }}
        className="relative"
      >
        <div className="overflow-hidden rounded-2xl">
          <Mark className="w-[min(72vw,360px)]" />
        </div>

        {/* light raking across the foil */}
        {!reduce && (
          <motion.span
            aria-hidden
            initial={{ x: "-140%" }}
            animate={{ x: "240%" }}
            transition={{ duration: 1.5, delay: 0.55, ease: "easeInOut" }}
            className="pointer-events-none absolute inset-y-0 left-0 w-1/3 -skew-x-12"
            style={{
              background:
                "linear-gradient(100deg,transparent,rgba(255,255,255,0.55),rgba(239,215,154,0.75),transparent)",
            }}
          />
        )}
      </motion.div>

      <motion.p
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: reduce ? 0.2 : 1.0, duration: 0.7 }}
        className="label relative mt-9 text-gold"
      >
        2026 <span className="text-sage">→</span> 2027
      </motion.p>

      <motion.p
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: reduce ? 0.3 : 1.3, duration: 0.7 }}
        className="display relative mt-3 max-w-[22ch] text-[clamp(1.25rem,3.6vw,2rem)] font-light italic leading-tight text-cream"
      >
        the other world is waiting
      </motion.p>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: reduce ? 0.4 : 2.2, duration: 0.6 }}
        className="label relative mt-8 text-sage/70"
      >
        tap to skip · opening the journey
      </motion.p>

      {/* running hairline: the intro's own clock */}
      <div className="absolute inset-x-0 bottom-0 h-[3px] bg-cream/10">
        <motion.div
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{
            duration: reduce ? 1.4 : 3.6,
            ease: "linear",
          }}
          className="h-full origin-left bg-gradient-to-r from-gold via-goldlt to-gold"
        />
      </div>
    </motion.div>
  );
}
