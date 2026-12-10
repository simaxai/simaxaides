import { useEffect, useState } from "react";
import {
  IconChip,
  IconDownload,
  IconHome,
  IconLayers,
  IconHelp,
  PAGE_ICON,
} from "./icons";
import { href, type Route } from "../lib/router";

const TABS: { route: string; label: string; icon: typeof IconHome }[] = [
  { route: "", label: "Home", icon: IconHome },
  { route: "features", label: "Features", icon: IconChip },
  { route: "models", label: "Models", icon: IconLayers },
  { route: "support", label: "Support", icon: IconHelp },
  { route: "download", label: "Get", icon: IconDownload },
];

const E = "cubic-bezier(.3,1.24,.5,1)";   /* bouncy */
const E2 = "cubic-bezier(.16,1,.3,1)";    /* fast ease-out */

export default function MobileTabs({ route }: { route: string }) {
  const current = (route as Route) ?? "";
  const [mounted, setMounted] = useState(false);
  const [prevRoute, setPrevRoute] = useState(current);
  const [tapped, setTapped] = useState<string | null>(null);

  /* one shot entrance */
  useEffect(() => {
    const id = window.setTimeout(() => setMounted(true), 60);
    return () => window.clearTimeout(id);
  }, []);

  /* when route changes fire a brief shrink on the icon that was active */
  useEffect(() => {
    if (prevRoute !== current) setPrevRoute(current);
  }, [current, prevRoute]);

  const tap = (r: string) => {
    setTapped(r);
    window.setTimeout(() => setTapped(null), 500);
  };

  return (
    <nav aria-label="Primary" className="fixed inset-x-0 bottom-0 z-40 md:hidden">
      {/* dock wrapper — slides up from below on mount */}
      <div
        className="pointer-events-none flex justify-center px-3 pb-[max(0.55rem,env(safe-area-inset-bottom))]"
        style={{
          transform: mounted ? "translateY(0)" : "translateY(110%)",
          opacity: mounted ? 1 : 0,
          filter: mounted ? "blur(0)" : "blur(12px)",
          transition: `transform .65s ${E}, opacity .55s ${E2}, filter .55s ${E2}`,
          willChange: "transform, opacity",
        }}
      >
        <div
          className="pointer-events-auto flex w-full max-w-md items-stretch gap-1 rounded-[24px] border border-white/8 bg-black/68 px-2 py-2 backdrop-blur-2xl backdrop-saturate-150"
          style={{
            boxShadow: mounted
              ? "0 0 0 1px rgba(255,255,255,0.06), 0 24px 48px -12px rgba(0,0,0,0.9)"
              : "none",
            transition: `box-shadow .6s ${E2}`,
          }}
        >
          {TABS.map((t, i) => {
            const Icon = PAGE_ICON[t.route] ?? t.icon;
            const active = current === t.route;
            const isJustTapped = tapped === (t.route || "home");

            return (
              <a
                key={t.route || "home"}
                href={href(t.route)}
                aria-current={active ? "page" : undefined}
                onClick={() => tap(t.route || "home")}
                className={`relative flex min-w-0 flex-1 flex-col items-center gap-1 rounded-[18px] px-1 py-2 ${
                  active ? "text-black" : "text-white/45"
                }`}
                style={{
                  /* each tab enters with its own spring, offset by 50ms each */
                  transform: mounted
                    ? isJustTapped
                      ? "scale(0.88)"
                      : active
                        ? "scale(1.02)"
                        : "scale(1)"
                    : "translateY(32px) scale(0.72)",
                  opacity: mounted ? 1 : 0,
                  filter: mounted ? "blur(0)" : "blur(6px)",
                  transition: `transform ${isJustTapped ? ".18s ease-in" : `.55s ${E}`}, opacity .5s ${E2} ${i * 55}ms, filter .5s ${E2} ${i * 55}ms, background-color .3s ${E2}, color .3s ${E2}`,
                  transitionDelay: mounted ? `${i * 55}ms` : "0ms",
                  backgroundColor: active ? "#ffffff" : undefined,
                }}
              >
                {/* icon: scale-down on tap, scale-up when active */}
                <span
                  className="relative"
                  style={{
                    transform: isJustTapped
                      ? "scale(0.7) rotate(-8deg)"
                      : active
                        ? "scale(1.08)"
                        : "scale(1)",
                    transition: `transform .4s ${E}`,
                    display: "block",
                  }}
                >
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 rounded-full"
                      style={{
                        background: "radial-gradient(circle, rgba(0,0,0,0.12) 0%, transparent 72%)",
                        transform: "scale(2.4)",
                        opacity: 0.5,
                        pointerEvents: "none",
                      }}
                    />
                  )}
                  <Icon
                    size={19}
                    className={active ? "drop-shadow-[0_0_4px_rgba(0,0,0,0.1)]" : ""}
                  />
                </span>

                {/* label */}
                <span
                  className="text-[10px] font-light tracking-[0.08em]"
                  style={{
                    transform: active ? "scale(1.05)" : "scale(1)",
                    transition: `transform .4s ${E}`,
                  }}
                >
                  {t.label}
                </span>

                {/* active underline */}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-4 bottom-1.5 rounded-full bg-black/40"
                    style={{
                      height: "1px",
                      animation: "dockActive .5s cubic-bezier(.3,1.24,.5,1) forwards",
                    }}
                  />
                )}
              </a>
            );
          })}
        </div>
      </div>

      <style>{`
        @keyframes dockActive {
          from { transform: scaleX(0); opacity: 0; }
          to   { transform: scaleX(1); opacity: 1; }
        }
        @media (prefers-reduced-motion: reduce) {
          [data-dock] { transition: none !important; transform: none !important; filter: none !important; }
        }
      `}</style>
    </nav>
  );
}
