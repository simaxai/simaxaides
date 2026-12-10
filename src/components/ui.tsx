import type { ReactNode } from "react";
import { Reveal } from "../lib/motion";

/**
 * Editorial section header: a narrow mono index against a wide display measure.
 * Deliberately spare — the label, a rule, the title. Nothing else.
 */
/* Every section now opens the way home does: title first, nothing above it. */
export function SectionHead({
  title,
  lead,
}: {
  index?: string;
  label?: string;
  title: ReactNode;
  lead?: ReactNode;
  meta?: ReactNode;
  variant?: "default" | "stacked";
}) {
  return (
    <div>
      <Reveal delay={60}>
        <h2 className="max-w-[18ch] text-[clamp(2.4rem,6vw,5.5rem)] font-thin leading-[1] tracking-[-0.042em]">
          {title}
        </h2>
      </Reveal>
      {lead ? (
        <Reveal delay={150}>
          <p className="mt-7 max-w-[50ch] text-[17px] font-light leading-[1.7] text-white/60 md:text-[19px]">
            {lead}
          </p>
        </Reveal>
      ) : null}
    </div>
  );
}

/** Frosted button. */
export function GlassButton({
  children,
  onClick,
  href,
  className = "",
  size = "md",
}: {
  children: ReactNode;
  onClick?: () => void;
  href?: string;
  className?: string;
  size?: "sm" | "md";
}) {
  const base =
    "group inline-flex items-center justify-center gap-2.5 rounded-full border border-white/20 bg-white/10 text-white backdrop-blur-xl backdrop-saturate-150 transition-all duration-300 ease-[cubic-bezier(.16,1,.3,1)] hover:border-white hover:bg-white hover:text-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:ring-offset-2 focus-visible:ring-offset-black";
  const sizing = size === "sm" ? "px-4 py-2 text-[13px]" : "px-6 py-3.5 text-[15px]";

  if (href) {
    return (
      <a href={href} className={`${base} ${sizing} ${className}`}>
        {children}
      </a>
    );
  }
  return (
    <button type="button" onClick={onClick} className={`${base} ${sizing} ${className}`}>
      {children}
    </button>
  );
}
