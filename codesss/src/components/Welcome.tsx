"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import SiteHeader from "./SiteHeader";

type Props = {
  onBegin: (name: string) => Promise<void>;
};

const rise = {
  hidden: { opacity: 0, y: 22, filter: "blur(8px)" },
  show: { opacity: 1, y: 0, filter: "blur(0px)" },
};

export default function Welcome({ onBegin }: Props) {
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const value = name.trim();
    if (value.length < 1) {
      setError("Tell us who is beginning this journey.");
      return;
    }
    setError(null);
    setPending(true);
    try {
      await onBegin(value.slice(0, 80));
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col">
      <SiteHeader
        right={
          <a
            href="/admin"
            className="label text-sage/45 transition hover:text-sage"
          >
            admin
          </a>
        }
      />

      {/* ---------- the invitation ---------- */}
      <div className="grid flex-1 grid-cols-1 items-center gap-10 px-5 py-10 md:grid-cols-[1.05fr_0.95fr] md:gap-16 md:px-12 md:py-14 lg:px-20">
        <div className="pointer-events-none absolute -right-32 top-1/4 h-[520px] w-[520px] rounded-full bg-gold/10 blur-[130px]" />
        <div className="pointer-events-none absolute -left-40 bottom-0 h-[400px] w-[400px] rounded-full bg-forest/30 blur-[120px]" />

        <motion.div
          initial="hidden"
          animate="show"
          transition={{ staggerChildren: 0.11, delayChildren: 0.05 }}
          className="relative"
        >
          <motion.p
            variants={rise}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="label text-gold"
          >
            2026 <span className="text-sage">→</span> 2027 · A Journey of
            Memories
          </motion.p>

          <motion.h1
            variants={rise}
            transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
            className="display mt-4 max-w-[15ch] text-[clamp(2.2rem,6.4vw,4.2rem)] font-light leading-[1.02] text-cream"
          >
            Gather the{" "}
            <em className="font-semibold italic text-goldlt">quiet light</em> of
            a year that carried us.
          </motion.h1>

          <motion.p
            variants={rise}
            transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
            className="mt-5 max-w-[52ch] text-[clamp(0.98rem,1.6vw,1.12rem)] leading-relaxed text-cream/75"
          >
            Ten scenes, sixty seconds, one passage — from the rains of 2026 to
            the open hands of 2027. Then a card, made in your name, for the
            person who held the deepest space.
          </motion.p>

          <motion.div
            variants={rise}
            transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
            className="mt-5 h-px w-24 bg-gold/50"
          />

          <motion.p
            variants={rise}
            transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
            className="ml mt-4 text-[clamp(0.98rem,1.7vw,1.15rem)] text-cream2/85"
          >
            2026-ന്റെ ഓർമ്മകളിലൂടെ ഒരു യാത്ര.
          </motion.p>
        </motion.div>

        {/* ---------- boarding pass ---------- */}
        <motion.form
          onSubmit={submit}
          initial={{ opacity: 0, y: 30, rotate: -0.8 }}
          animate={{ opacity: 1, y: 0, rotate: 0 }}
          transition={{ duration: 0.85, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="relative mx-auto w-full max-w-[460px]"
        >
          <div className="ticket-notch relative overflow-hidden rounded-2xl bg-cream px-6 py-7 text-ink shadow-[0_40px_90px_-30px_rgba(0,0,0,0.9)]">
            <div className="pointer-events-none absolute inset-0 opacity-[0.35] mix-blend-multiply [background-image:repeating-linear-gradient(90deg,transparent_0_22px,rgba(20,80,59,0.05)_22px_23px)]" />

            <div className="relative flex items-center justify-between">
              <span className="label text-forest">Boarding Pass</span>
              <span className="label tnum text-forest/60">Seat · MEMORY</span>
            </div>

            <div className="relative mt-6 flex items-end justify-between gap-3">
              <div>
                <p className="label text-forest/50">From</p>
                <p className="display tnum text-[clamp(2rem,7vw,2.9rem)] font-semibold leading-none text-ink">
                  2026
                </p>
              </div>
              <div className="relative mb-3 flex-1 border-t-2 border-dashed border-forest/40">
                <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-cream px-2">
                  <svg
                    viewBox="0 0 24 24"
                    className="h-4 w-4 text-gold"
                    aria-hidden
                  >
                    <path
                      d="M12 1.5l2.3 6.9L21.5 12l-7.2 3.6L12 22.5l-2.3-6.9L2.5 12l7.2-3.6z"
                      fill="currentColor"
                    />
                  </svg>
                </span>
              </div>
              <div className="text-right">
                <p className="label text-forest/50">To</p>
                <p className="display tnum text-[clamp(2rem,7vw,2.9rem)] font-semibold leading-none text-forest">
                  2027
                </p>
              </div>
            </div>

            <div className="relative mt-7 border-t border-dashed border-forest/30 pt-5">
              <label htmlFor="by" className="label text-forest/70">
                Passenger · {"{by}"}
              </label>
              <input
                id="by"
                value={name}
                onChange={(e) => {
                  setName(e.target.value.slice(0, 80));
                  if (error) setError(null);
                }}
                placeholder="Enter your name"
                autoComplete="name"
                autoCapitalize="off"
                autoCorrect="off"
                spellCheck={false}
                autoFocus
                className="display mt-2 w-full border-b-2 border-forest/25 bg-transparent pb-2 text-[clamp(1.3rem,4.4vw,1.7rem)] italic text-ink outline-none transition placeholder:text-forest/35 focus:border-gold"
              />
              <div className="mt-1.5 flex min-h-[18px] justify-between">
                <span className="label text-red-700/90">{error ?? ""}</span>
                <span className="label tnum text-forest/45">
                  {name.length}/80
                </span>
              </div>

              <button
                type="submit"
                disabled={pending}
                className="label group mt-5 flex w-full items-center justify-center gap-3 rounded-xl bg-forest px-5 py-4 text-cream transition hover:bg-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-gold disabled:opacity-70"
              >
                {pending
                  ? "Opening the journey…"
                  : "Begin the 2026 → 2027 Journey"}
                <svg
                  viewBox="0 0 16 16"
                  className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1"
                  aria-hidden
                >
                  <path
                    d="M2 8h11m0 0L9.5 4.5M13 8l-3.5 3.5"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    fill="none"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>

              <p className="mt-4 text-center text-[12px] leading-relaxed text-forest/60">
                Non-stop · 60 seconds · 10 scenes · your name is kept with a
                timestamp and device type.
              </p>
            </div>
          </div>

          <p className="label mt-5 text-center text-sage/45">
            Photography via Unsplash · wishes logged in real time
          </p>
        </motion.form>
      </div>
    </div>
  );
}
