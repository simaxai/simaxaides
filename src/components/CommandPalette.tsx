import { useEffect, useMemo, useRef, useState } from "react";
import { IconArrowRight, IconSearch } from "./icons";
import { SITE_INDEX, href } from "../lib/router";
import { pauseSmooth } from "../lib/smooth";

type Props = { open: boolean; onClose: () => void; route: string };

/** ⌘K / Ctrl+K / "/" — one box, every page. */
export default function CommandPalette({ open, onClose, route }: Props) {
  const [q, setQ] = useState("");
  const [idx, setIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const results = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return SITE_INDEX;
    return SITE_INDEX.filter((p) =>
      `${p.n} ${p.label} ${p.desc}`.toLowerCase().includes(needle),
    );
  }, [q]);

  useEffect(() => {
    if (!open) return;
    setQ("");
    setIdx(0);
    pauseSmooth(true);
    document.body.style.overflow = "hidden";
    const t = window.setTimeout(() => inputRef.current?.focus(), 60);
    return () => {
      window.clearTimeout(t);
      document.body.style.overflow = "";
      pauseSmooth(false);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setIdx((i) => Math.min(results.length - 1, i + 1));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setIdx((i) => Math.max(0, i - 1));
      } else if (e.key === "Enter") {
        const p = results[idx];
        if (p) {
          window.location.hash = href(p.route);
          onClose();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, results, idx, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-start justify-center px-4 pt-[14vh]"
      role="dialog"
      aria-modal="true"
      aria-label="Jump to a page"
    >
      <button
        type="button"
        aria-label="Close"
        onClick={onClose}
        className="absolute inset-0 cursor-default bg-black/75 backdrop-blur-xl"
      />

      <div className="relative w-full max-w-[560px] overflow-hidden rounded-[24px] bg-black/90 backdrop-blur-2xl">
        <div className="flex items-center gap-3 border-b border-white/10 px-5 py-4">
          <IconSearch size={16} className="shrink-0 text-white/50" />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setIdx(0);
            }}
            placeholder="Jump to a page…"
            className="min-w-0 flex-1 bg-transparent text-[16px] font-light text-white placeholder:text-white/40 focus:outline-none"
          />
          <span className="spec shrink-0 text-white/40">esc</span>
        </div>

        <ul className="max-h-[52vh] overflow-y-auto p-2">
          {results.length === 0 && (
            <li className="px-4 py-7 text-[15px] font-light text-white/55">
              Nothing matches “{q}”.{" "}
              <span className="text-white/35">Try “model”, “privacy” or “cloud”.</span>
            </li>
          )}
          {results.map((p, i) => {
            const active = i === idx;
            const isCurrent = p.route === route;
            return (
              <li key={p.route || "home"}>
                <a
                  href={href(p.route)}
                  onClick={onClose}
                  onMouseEnter={() => setIdx(i)}
                  className={`flex items-center gap-4 rounded-[16px] px-4 py-3 transition-colors duration-150 ${
                    active ? "bg-white text-black" : "text-white/75"
                  }`}
                >
                  <span className={`spec shrink-0 ${active ? "text-black/55" : "text-white/40"}`}>
                    {p.n}
                  </span>
                  <span className="flex-1 text-[16px] font-light">{p.label}</span>
                  {isCurrent && (
                    <span className={`spec ${active ? "text-black/55" : "text-white/45"}`}>here</span>
                  )}
                  <span
                    className={`hidden shrink-0 text-[13px] font-light sm:block ${
                      active ? "text-black/60" : "text-white/45"
                    }`}
                  >
                    {p.desc}
                  </span>
                  <IconArrowRight
                    size={15}
                    className={active ? "text-black" : "text-white/35"}
                  />
                </a>
              </li>
            );
          })}
        </ul>

        <div className="flex items-center justify-between border-t border-white/10 px-5 py-3">
          <span className="spec text-white/40">↑↓ move · ↵ open</span>
          <span className="spec text-white/40">SIMAX</span>
        </div>
      </div>
    </div>
  );
}
