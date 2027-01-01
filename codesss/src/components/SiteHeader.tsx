import type { ReactNode } from "react";
import Mark from "./Mark";

type Props = {
  right?: ReactNode;
};

/**
 * The only place the website logo appears: a slim, foil-stamped header.
 */
export default function SiteHeader({ right }: Props) {
  return (
    <header className="sticky top-0 z-40 flex items-center justify-between gap-4 border-b border-gold/25 bg-ink/90 px-4 py-3 backdrop-blur-md md:px-10 md:py-4">
      <a href="/" className="group flex items-center gap-3 focus:outline-none">
        <Mark
          className="h-11 w-auto shrink-0 rounded-md shadow-[0_6px_20px_-8px_rgba(0,0,0,0.9)] transition-transform duration-500 group-hover:-translate-y-0.5 md:h-12"
          title="2026 → 2027"
        />
        <span className="min-w-0">
          <span className="label block text-gold">
            2026 <span className="text-sage">→</span> 2027
          </span>
          <span className="hidden truncate font-display text-[13px] italic text-cream/70 sm:block">
            A Journey of Memories &amp; New Year Wishes
          </span>
        </span>
      </a>
      {right ? <div className="shrink-0">{right}</div> : null}
    </header>
  );
}
