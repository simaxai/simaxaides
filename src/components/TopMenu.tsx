import { useEffect, useState } from "react";
import { IconClose, IconDots, PAGE_ICON } from "./icons";
import { SITE_INDEX, href } from "../lib/router";
import { pauseSmooth } from "../lib/smooth";

/**
 * Top-right shortcut: one button, every page. The sheet enters with the same
 * fade-rise-blur choreography as the rest of the site, but the button itself
 * now feels calmer and more precise.
 */
export default function TopMenu({ route }: { route: string }) {
  const [open, setOpen] = useState(false);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    if (!open) {
      setShown(false);
      return;
    }
    pauseSmooth(true);
    document.body.style.overflow = "hidden";
    const raf = requestAnimationFrame(() => setShown(true));
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      cancelAnimationFrame(raf);
      pauseSmooth(false);
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const EASE = "cubic-bezier(.16,1,.3,1)";

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? "Close all pages" : "All pages"}
        aria-expanded={open}
        className="group flex h-9 w-9 items-center justify-center rounded-full border border-white/12 bg-white/[0.04] text-white/70 backdrop-blur-xl transition-all duration-300 hover:border-white/30 hover:bg-white/[0.08] hover:text-white"
      >
        <span
          className="transition-transform duration-500"
          style={{ transform: open ? "rotate(90deg)" : "none", transitionTimingFunction: EASE }}
        >
          {open ? <IconClose size={15} /> : <IconDots size={16} />}
        </span>
      </button>

      {open && (
        <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="All pages">
          <button
            type="button"
            aria-label="Close"
            onClick={() => setOpen(false)}
            className="absolute inset-0 cursor-default bg-black/70 backdrop-blur-xl transition-opacity duration-500"
            style={{ opacity: shown ? 1 : 0, transitionTimingFunction: EASE }}
          />

          <div
            className="absolute right-3 top-16 max-h-[76vh] w-[min(92vw,360px)] overflow-y-auto rounded-[24px] bg-black/90 p-2 backdrop-blur-2xl md:right-6 md:top-[76px]"
            style={{
              opacity: shown ? 1 : 0,
              transform: shown ? "translateY(0) scale(1)" : "translateY(-14px) scale(0.97)",
              filter: shown ? "blur(0)" : "blur(10px)",
              transition: `opacity .5s ${EASE}, transform .5s ${EASE}, filter .5s ${EASE}`,
              transformOrigin: "top right",
            }}
          >
            <p className="micro px-4 pb-2 pt-3 text-white/50">All pages</p>
            {SITE_INDEX.map((p, i) => {
              const Icon = PAGE_ICON[p.route];
              const active = route === p.route;
              return (
                <a
                  key={p.route || "home"}
                  href={href(p.route)}
                  onClick={() => setOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={`flex items-center gap-4 rounded-[16px] px-4 py-3 transition-colors duration-200 ${
                    active ? "bg-white text-black" : "text-white/75 hover:bg-white/10"
                  }`}
                  style={{
                    opacity: shown ? 1 : 0,
                    transform: shown ? "translateY(0)" : "translateY(10px)",
                    filter: shown ? "blur(0)" : "blur(6px)",
                    transition: `opacity .45s ${EASE} ${90 + i * 32}ms, transform .45s ${EASE} ${
                      90 + i * 32
                    }ms, filter .45s ${EASE} ${90 + i * 32}ms, background-color .2s, color .2s`,
                  }}
                >
                  <span className={`spec shrink-0 ${active ? "text-black/55" : "text-white/40"}`}>
                    {p.n}
                  </span>
                  {Icon && <Icon size={17} className={active ? "text-black" : "text-white/60"} />}
                  <span className="min-w-0 flex-1">
                    <span className="block text-[15px] font-light leading-tight">{p.label}</span>
                    <span
                      className={`mt-0.5 block truncate text-[12px] font-light leading-tight ${
                        active ? "text-black/60" : "text-white/45"
                      }`}
                    >
                      {p.desc}
                    </span>
                  </span>
                </a>
              );
            })}
          </div>
        </div>
      )}
    </>
  );
}
