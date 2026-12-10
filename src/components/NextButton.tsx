import { useEffect, useRef, useState } from "react";
import { IconArrowRight, PAGE_ICON } from "./icons";
import { SITE_INDEX, href } from "../lib/router";

/**
 * The single desktop hand-off: one button, bottom-centre,
 * now with a quiet progress fill showing where you are in the sequence.
 */
export default function NextButton({ route, tucked }: { route: string; tucked?: boolean }) {
  const [atEnd, setAtEnd] = useState(false);
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const isMac =
    typeof navigator !== "undefined" && /Mac|iP(hone|ad|od)/.test(navigator.platform);

  const order = SITE_INDEX.map((s) => s.route);
  const i = order.indexOf(route as (typeof order)[number]);
  const next = SITE_INDEX[(i + 1) % SITE_INDEX.length];
  const Icon = PAGE_ICON[next.route] ?? IconArrowRight;
  const isFirst = route === "";
  const pct = Math.round(((Math.max(i, 0) + 1) / SITE_INDEX.length) * 100);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([entry]) => setAtEnd(entry.isIntersecting), { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, [route]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "ArrowRight") {
        e.preventDefault();
        window.location.hash = href(next.route);
      } else if (e.key === "ArrowLeft" && i > 0) {
        e.preventDefault();
        window.location.hash = href(order[i - 1]);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next.route, i, order]);

  return (
    <>
      <div ref={sentinelRef} aria-hidden="true" />

      <div
        className={`pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center px-6 pb-[max(1.25rem,env(safe-area-inset-bottom))] transition-all duration-500 ease-[cubic-bezier(.16,1,.3,1)] ${
          tucked ? "translate-y-3 opacity-0" : "translate-y-0 opacity-100"
        }`}
      >
        <a
          href={href(next.route)}
          aria-label={`Continue to ${next.label} — page ${next.n}`}
          title={isMac ? "→" : "→ — next page"}
          className="group pointer-events-auto relative inline-flex items-center gap-3 overflow-hidden rounded-full border border-white/20 bg-black/65 px-4 py-2.5 backdrop-blur-xl backdrop-saturate-150 transition-all duration-300 ease-[cubic-bezier(.16,1,.3,1)] hover:border-white hover:bg-white hover:text-black md:gap-3.5 md:px-6 md:py-3"
        >
          <span
            aria-hidden="true"
            className="absolute inset-y-0 left-0 bg-white/[0.05] transition-[width,background-color] duration-500 ease-[cubic-bezier(.16,1,.3,1)] group-hover:bg-black/[0.06]"
            style={{ width: `${pct}%` }}
          />

          <span className="relative flex h-7 w-7 items-center justify-center rounded-full border border-white/25 transition-colors duration-300 group-hover:border-black/25">
            <Icon size={15} className="text-white transition-colors duration-300 group-hover:text-black" />
          </span>
          <span className="relative flex flex-col items-start leading-none">
            <span className="micro text-white/45 transition-colors duration-300 group-hover:text-black/50">
              {isFirst ? "Begin" : atEnd ? "Start over" : "Next"}
            </span>
            <span className="mt-1 text-[15px] font-light text-white transition-colors duration-300 group-hover:text-black md:text-[16px]">
              {next.label}
            </span>
          </span>
          <span className="relative spec hidden text-white/35 transition-colors duration-300 group-hover:text-black/40 sm:inline">
            {String(Math.max(i, 0) + 1).padStart(2, "0")}/{String(SITE_INDEX.length).padStart(2, "0")}
          </span>
          <IconArrowRight
            size={16}
            className="relative text-white/50 transition-all duration-500 ease-[cubic-bezier(.16,1,.3,1)] group-hover:translate-x-1 group-hover:text-black"
          />
        </a>
      </div>
    </>
  );
}
