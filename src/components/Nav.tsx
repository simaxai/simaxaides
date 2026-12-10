import { useEffect, useRef, useState } from "react";
import { pauseSmooth } from "../lib/smooth";
import CommandPalette from "./CommandPalette";
import TopMenu from "./TopMenu";

/**
 * The bar carries orientation, not controls: who you are, where you are,
 * how far you have read. Everything else lives behind ⌘K.
 */
export default function Nav({
  route,
  palette,
  setPalette,
}: {
  route: string;
  palette: boolean;
  setPalette: (v: boolean) => void;
}) {
  const [scrolled, setScrolled] = useState(false);
  const [tucked, setTucked] = useState(false);
  const barRef = useRef<HTMLDivElement | null>(null);
  const lastY = useRef(0);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      setScrolled(y > 24);
      if (Math.abs(y - lastY.current) > 6) {
        setTucked(y > 170 && y > lastY.current);
        lastY.current = y;
      }
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? y / max : 0;
      if (barRef.current) barRef.current.style.transform = `scaleX(${Math.min(1, Math.max(0, p))})`;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  /* ⌘K / Ctrl+K / "/" — the only way in, and it is not a control on the bar */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      const typing =
        !!t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable);
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPalette(!palette);
      } else if (e.key === "Escape") {
        setPalette(false);
      } else if (e.key === "/" && !typing && !palette) {
        e.preventDefault();
        setPalette(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [palette, setPalette]);

  useEffect(() => {
    pauseSmooth(palette);
    return () => pauseSmooth(false);
  }, [palette]);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] ${
          tucked && !palette ? "-translate-y-full" : "translate-y-0"
        }`}
      >
        <div
          className={`border-b transition-[background-color,border-color,backdrop-filter] duration-500 ${
            scrolled
              ? "border-white/10 bg-black/55 backdrop-blur-xl backdrop-saturate-150"
              : "border-transparent bg-transparent"
          }`}
        >
          <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-end gap-4 px-6 md:h-[72px] md:px-10 xl:px-16">
            <TopMenu route={route} />
          </div>
        </div>

        <div className="h-px w-full mix-blend-difference">
          <div
            ref={barRef}
            className="h-full w-full origin-left bg-white"
            style={{ transform: "scaleX(0)" }}
          />
        </div>
      </header>

      <CommandPalette open={palette} onClose={() => setPalette(false)} route={route} />
    </>
  );
}

