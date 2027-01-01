"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import SiteHeader from "./SiteHeader";
import {
  CARD_H,
  CARD_W,
  CTA,
  drawWishCard,
  ML_MESSAGE,
  EN_MESSAGE,
  cardToBlob,
} from "@/lib/wishCard";

type Props = {
  byName: string;
  onRestart: () => void;
};

type Channel = "native" | "whatsapp" | "copy";

export default function WishStudio({ byName, onRestart }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [name, setName] = useState("");
  const [siteUrl, setSiteUrl] = useState("");
  const [toast, setToast] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [fallback, setFallback] = useState(false);
  const wishRef = useRef<{
    key: string;
    id: number | null;
    pending?: Promise<number | null>;
  }>({ key: "", id: null });

  const by = byName.trim() || "A friend";
  const to = name.trim();

  useEffect(() => {
    setSiteUrl(window.location.origin);
  }, []);

  const say = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 4200);
  }, []);

  // live card regeneration
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const t = window.setTimeout(() => {
      drawWishCard(canvas, {
        by,
        name: to || "Friend",
        siteUrl: siteUrl || "2026-2027.journey",
      }).catch((err) => console.error("card render failed", err));
    }, 160);
    return () => window.clearTimeout(t);
  }, [by, to, siteUrl]);

  const ensureWish = useCallback(async (): Promise<number | null> => {
    if (!to) return null;
    const key = `${by}::${to}`;
    const current = wishRef.current;
    if (current.key === key) {
      if (current.id) return current.id;
      if (current.pending) return current.pending;
    }
    const pending = fetch("/api/wish", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ by, name: to }),
    })
      .then((r) => r.json())
      .then((j) => (typeof j.id === "number" ? j.id : null))
      .catch(() => null);
    wishRef.current = { key, id: null, pending };
    const id = await pending;
    wishRef.current = { key, id };
    return id;
  }, [by, to]);

  const logShare = useCallback(async (channel: Channel) => {
    const id = wishRef.current.id;
    if (!id) return;
    fetch("/api/wish/share", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, channel }),
    }).catch(() => undefined);
  }, []);

  const shareText = useCallback(
    () =>
      `${EN_MESSAGE(to || "Friend", by)}\n\n${ML_MESSAGE(to || "Friend", by)}\n\n${CTA} — ${siteUrl}`,
    [to, by, siteUrl],
  );

  const download = useCallback(async () => {
    if (!to) return;
    setBusy(true);
    try {
      await ensureWish();
      const canvas = canvasRef.current;
      if (!canvas) return;
      const blob = await cardToBlob(canvas);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `new-year-2027-${to.replace(/[^\w-]+/g, "-").toLowerCase()}.png`;
      a.click();
      URL.revokeObjectURL(url);
      say("Card saved — 1080 × 1350 PNG, ready for your Story.");
    } catch {
      say("This browser blocked the download. Try long-pressing the card.");
    } finally {
      setBusy(false);
    }
  }, [to, ensureWish, say]);

  const copyMessage = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(shareText());
      await logShare("copy");
      say("Wish copied — the link is wrapped in the call to action.");
    } catch {
      say("Copying was blocked. Long-press the card instead.");
    }
  }, [shareText, logShare, say]);

  const openWhatsApp = useCallback(async () => {
    await logShare("whatsapp");
    window.open(
      `https://wa.me/?text=${encodeURIComponent(shareText())}`,
      "_blank",
      "noopener",
    );
    say("WhatsApp is open with your wish.");
  }, [shareText, logShare, say]);

  /**
   * One button, one flow: attach the card image + bilingual message + the
   * site link wrapped in the call to action, via the native share sheet,
   * with a clean manual fallback when the browser has no share API.
   */
  const sendWish = useCallback(async () => {
    if (!to) {
      say("Enter your best friend's name first — the card needs a recipient.");
      return;
    }
    setBusy(true);
    try {
      await ensureWish();
      const canvas = canvasRef.current;
      const blob = canvas ? await cardToBlob(canvas) : null;
      const file =
        blob && typeof File !== "undefined"
          ? new File(
              [blob],
              `new-year-2027-${to.replace(/[^\w-]+/g, "-").toLowerCase()}.png`,
              { type: "image/png" },
            )
          : null;
      const text = shareText();
      const canFiles = !!(
        file &&
        typeof navigator !== "undefined" &&
        navigator.canShare?.({ files: [file] })
      );

      if (navigator.share && canFiles) {
        await navigator.share({
          files: [file!],
          text,
          title: CTA,
        });
        await logShare("native");
        say("Wish sent — thank you for carrying the warmth forward.");
      } else if (navigator.share) {
        await navigator.share({ text, title: CTA, url: siteUrl });
        await logShare("native");
        say("Wish sent — thank you for carrying the warmth forward.");
      } else {
        setFallback(true);
        say("No share sheet here — use the options below.");
      }
    } catch (err) {
      const name = (err as { name?: string })?.name;
      if (name === "AbortError") {
        say("No problem — the card is still yours to keep.");
      } else {
        setFallback(true);
        say("The share sheet didn't open — use the options below.");
      }
    } finally {
      setBusy(false);
    }
  }, [to, ensureWish, shareText, siteUrl, logShare, say]);

  const pill =
    "label rounded-full border border-gold/45 px-4 py-2.5 text-gold transition hover:bg-gold hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-gold";

  return (
    <div className="relative min-h-screen">
      <SiteHeader
        right={<span className="label text-sage/70">Wishing Studio</span>}
      />

      <div
        className="pointer-events-none absolute inset-0 opacity-[0.14]"
        style={{
          backgroundImage:
            "url(https://images.unsplash.com/photo-1467810563316-b5476525c0f9?auto=format&fit=crop&w=1600&q=70)",
          backgroundSize: "cover",
          backgroundPosition: "center",
          maskImage:
            "radial-gradient(120% 80% at 70% 10%, black, transparent 70%)",
          WebkitMaskImage:
            "radial-gradient(120% 80% at 70% 10%, black, transparent 70%)",
        }}
      />
      <div className="pointer-events-none absolute -left-40 top-1/3 h-[520px] w-[520px] rounded-full bg-gold/10 blur-[120px]" />

      <div className="relative mx-auto w-full max-w-6xl px-5 py-10 md:px-10 md:py-14">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        >
          <p className="label text-gold">The Wishing Studio</p>
          <h1 className="display mt-4 max-w-[16ch] text-[clamp(2.1rem,6vw,4.2rem)] font-light leading-[1.02] text-cream">
            Every year leaves its{" "}
            <em className="font-semibold text-goldlt">quiet heroes.</em>
          </h1>
          <p className="mt-5 max-w-[54ch] text-[clamp(1rem,1.7vw,1.2rem)] leading-relaxed text-cream/75">
            Enter your best friend&apos;s name — the one who held the deepest
            space in your heart in 2026.
          </p>
        </motion.div>

        <div className="mt-9 grid gap-10 md:mt-12 md:grid-cols-[minmax(0,1fr)_minmax(0,440px)] md:gap-14">
          {/* ---------- controls ---------- */}
          <div className="order-2 md:order-1">
            <div>
              <span className="label text-gold">
                Best friend · {"{name}"}
              </span>
              <p className="mt-3 text-[clamp(1.05rem,2vw,1.3rem)] leading-snug text-cream">
                Enter your best friend&apos;s name
              </p>
              <p className="ml mt-1 text-[clamp(0.98rem,1.8vw,1.15rem)] text-cream2/90">
                നിങ്ങളുടെ ഏറ്റവും നല്ല സുഹൃത്തിന്റെ പേര് നൽകുക
              </p>
            </div>

            <input
              id="recipient"
              value={name}
              onChange={(e) => setName(e.target.value.slice(0, 32))}
              placeholder="Their name"
              autoComplete="off"
              aria-label="Your best friend's name"
              className="display mt-4 w-full border-b border-cream/25 bg-transparent pb-3 text-[clamp(1.5rem,4vw,2.4rem)] italic text-cream outline-none transition placeholder:text-sage/50 focus:border-gold"
            />
            <div className="mt-2 flex justify-between">
              <span className="label text-sage/60">
                {by} <span className="text-gold">→</span> {to || "…"}
              </span>
              <span className="label tnum text-sage/50">{to.length}/32</span>
            </div>

            <div className="mt-7 rounded-2xl border border-gold/25 bg-cream/[0.05] p-5">
              <p className="label text-gold/90">The message on the card</p>
              <p className="display mt-3 text-[1.05rem] italic leading-snug text-cream">
                “{EN_MESSAGE(to || "Friend", by)}”
              </p>
              <div className="my-3 h-px w-16 bg-gold/40" />
              <p className="ml text-[0.98rem] leading-relaxed text-cream2/85">
                {ML_MESSAGE(to || "Friend", by)}
              </p>
            </div>

            {/* ---------- the single send button ---------- */}
            <button
              onClick={sendWish}
              disabled={busy}
              className="group mt-7 flex w-full items-center justify-between gap-4 rounded-2xl bg-gradient-to-r from-gold to-goldlt px-6 py-5 text-ink shadow-[0_24px_60px_-30px_rgba(199,154,60,0.9)] transition hover:brightness-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-cream disabled:cursor-wait disabled:opacity-70"
            >
              <span className="text-left">
                <span className="label block">
                  {busy ? "Preparing your wish…" : "Send Wish"}
                </span>
                <span className="mt-1 block text-[12px] font-semibold leading-snug opacity-80">
                  Attaches the card image, both messages, and your link
                </span>
              </span>
              <svg
                viewBox="0 0 24 24"
                className="h-6 w-6 shrink-0 transition-transform group-hover:translate-x-1"
                aria-hidden
              >
                <path
                  d="M3 11.5L21 3l-7.5 18-2.5-7.5L3 11.5z"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinejoin="round"
                />
              </svg>
            </button>

            {/* ---------- clean fallback when there is no share sheet ---------- */}
            <AnimatePresence>
              {fallback && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                  className="overflow-hidden"
                >
                  <div className="mt-4 rounded-2xl border border-gold/35 bg-ink2/85 p-5 backdrop-blur">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="label text-gold">Send it manually</p>
                        <p className="mt-1.5 text-sm leading-relaxed text-cream/75">
                          This browser has no share sheet. Your wish text — with
                          the site link inside “{CTA}” — is ready below, and the
                          card is ready to save.
                        </p>
                      </div>
                      <button
                        onClick={() => setFallback(false)}
                        aria-label="Dismiss"
                        className="label shrink-0 text-sage transition hover:text-cream"
                      >
                        ✕
                      </button>
                    </div>
                    <div className="mt-4 flex flex-wrap gap-2.5">
                      <button onClick={openWhatsApp} className={pill}>
                        WhatsApp ↗
                      </button>
                      <button onClick={copyMessage} className={pill}>
                        Copy message
                      </button>
                      <button onClick={download} className={pill}>
                        Save card PNG ↓
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-cream/10 pt-6">
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                <button
                  onClick={download}
                  disabled={busy}
                  className="label text-sage underline-offset-4 transition hover:text-cream hover:underline"
                >
                  Save card as PNG
                </button>
                <button
                  onClick={onRestart}
                  className="label text-gold underline-offset-4 transition hover:text-goldlt hover:underline"
                >
                  Start a new journey
                </button>
              </div>
            </div>

            <p className="mt-5 max-w-[54ch] text-sm leading-relaxed text-sage">
              Every wish is logged — sender, recipient, timestamp — and every
              share carries the site link inside “{CTA}”.
            </p>
          </div>

          {/* ---------- the card ---------- */}
          <div className="order-1 md:order-2">
            <div className="md:sticky md:top-24">
              <motion.div
                initial={{ opacity: 0, y: 26, rotate: -1.2 }}
                animate={{ opacity: 1, y: 0, rotate: 0 }}
                transition={{
                  duration: 0.8,
                  delay: 0.15,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="relative mx-auto max-w-[440px] overflow-hidden rounded-[22px] shadow-[0_40px_90px_-30px_rgba(0,0,0,0.85)] ring-1 ring-cream/15"
              >
                <canvas
                  ref={canvasRef}
                  width={CARD_W}
                  height={CARD_H}
                  aria-label={`New year wish card for ${to || "Friend"} from ${by}`}
                  className="block h-auto w-full bg-white"
                />
              </motion.div>
              <p className="label mt-4 text-center text-sage/70">
                1080 × 1350 · live preview · PNG
              </p>
            </div>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            className="fixed inset-x-4 bottom-5 z-50 mx-auto max-w-md rounded-full border border-gold/40 bg-ink2/95 px-5 py-3 text-center text-sm text-cream shadow-2xl backdrop-blur"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
