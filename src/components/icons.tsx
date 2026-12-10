import type { ReactNode, SVGProps } from "react";

type P = SVGProps<SVGSVGElement> & { size?: number };

/**
 * SIMAX icon set, rebuilt on a strict 18-unit live area inside a 24 grid.
 * One weight (1.25), round terminals, 2.5 corner radius, and every glyph
 * reduced to the fewest strokes that still read at 16px.
 */
function Glyph({ children, strokeWidth = 1.25, size, ...rest }: P & { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...rest}
    >
      {children}
    </svg>
  );
}

/* ── brand ─────────────────────────────────────────────── */
export const IconMark = (p: P) => (
  <Glyph strokeWidth={1.5} {...p}>
    <rect x="3" y="3" width="18" height="18" rx="5.5" />
    <path d="M16.5 8h-5a2.5 2.5 0 0 0 0 5h1.5a2.5 2.5 0 0 1 0 5h-5" />
  </Glyph>
);

/* ── pages ─────────────────────────────────────────────── */
export const IconHome = (p: P) => (
  <Glyph {...p}>
    <path d="M3.5 10.9 12 4.3l8.5 6.6V19a1.6 1.6 0 0 1-1.6 1.6H5.1A1.6 1.6 0 0 1 3.5 19Z" />
  </Glyph>
);

export const IconChip = (p: P) => (
  <Glyph {...p}>
    <rect x="7" y="7" width="10" height="10" rx="2.5" />
    <path d="M10.5 4v3M13.5 4v3M10.5 17v3M13.5 17v3M4 10.5h3M4 13.5h3M17 10.5h3M17 13.5h3" />
  </Glyph>
);

export const IconTerminal = (p: P) => (
  <Glyph {...p}>
    <rect x="3.5" y="5" width="17" height="14" rx="2.5" />
    <path d="M8 10.2 10.8 13 8 15.8M13.2 15.8h4" />
  </Glyph>
);

export const IconLayers = (p: P) => (
  <Glyph {...p}>
    <path d="M12 3.8 20.2 8.1 12 12.4 3.8 8.1Z" />
    <path d="M3.8 13.2 12 17.5l8.2-4.3" />
  </Glyph>
);

export const IconBars = (p: P) => (
  <Glyph {...p}>
    <path d="M5.5 20v-5.6M10.5 20V9.4M15.5 20v-7.4M20.5 20V4.6" />
  </Glyph>
);

export const IconShield = (p: P) => (
  <Glyph {...p}>
    <path d="M12 3.6 18.8 6.4v5.6c0 4.2-2.8 7-6.8 8.4-4-1.4-6.8-4.2-6.8-8.4V6.4Z" />
    <path d="M8.9 12.2 11.2 14.5 15.4 9.9" />
  </Glyph>
);

export const IconCloud = (p: P) => (
  <Glyph {...p}>
    <path d="M7.5 18.5a3.5 3.5 0 0 1-.4-6.98A5.5 5.5 0 0 1 17.6 10.4a4.05 4.05 0 0 1 .4 8.1Z" />
  </Glyph>
);

export const IconHelp = (p: P) => (
  <Glyph {...p}>
    <circle cx="12" cy="12" r="8.6" />
    <path d="M9.6 9.7a2.4 2.4 0 1 1 3.3 2.3c-.7.3-1 .9-1 1.6" />
    <circle cx="12" cy="16.6" r="0.85" fill="currentColor" stroke="none" />
  </Glyph>
);

export const IconDownload = (p: P) => (
  <Glyph {...p}>
    <path d="M12 4.4v10.4M8.2 11.2 12 15l3.8-3.8M5 19.6h14" />
  </Glyph>
);

export const IconPeople = (p: P) => (
  <Glyph {...p}>
    <circle cx="9.4" cy="8.6" r="3.1" />
    <path d="M4 19.8c.7-3 2.7-4.6 5.4-4.6s4.7 1.6 5.4 4.6" />
    <circle cx="17.2" cy="9.8" r="2.2" />
    <path d="M16.1 15.4c2.2.2 3.5 1.5 4 4.4" />
  </Glyph>
);

export const IconGrid = (p: P) => (
  <Glyph {...p}>
    <rect x="4" y="4" width="7" height="7" rx="2" />
    <rect x="13" y="4" width="7" height="7" rx="2" />
    <rect x="4" y="13" width="7" height="7" rx="2" />
    <rect x="13" y="13" width="7" height="7" rx="2" />
  </Glyph>
);

export const IconDots = (p: P) => (
  <Glyph strokeWidth={2} {...p}>
    <path d="M12 12h.01M12 6h.01M12 18h.01" />
  </Glyph>
);

/* ── platforms ─────────────────────────────────────────── */
export const IconLaptop = (p: P) => (
  <Glyph {...p}>
    <rect x="4.5" y="5.5" width="15" height="9.5" rx="2" />
    <path d="M2.6 18.6h18.8" />
  </Glyph>
);

export const IconMonitor = (p: P) => (
  <Glyph {...p}>
    <rect x="3.4" y="5" width="17.2" height="11" rx="2.5" />
    <path d="M9 19.4h6M12 16v3.4" />
  </Glyph>
);

export const IconPhone = (p: P) => (
  <Glyph {...p}>
    <rect x="7.4" y="3" width="9.2" height="18" rx="3" />
    <path d="M10.8 17.9h2.4" />
  </Glyph>
);

/* ── actions ───────────────────────────────────────────── */
export const IconArrowRight = (p: P) => (
  <Glyph {...p}>
    <path d="M4.6 12h14.8M13.4 6 19.4 12l-6 6" />
  </Glyph>
);

export const IconArrowLeft = (p: P) => (
  <Glyph {...p}>
    <path d="M19.4 12H4.6M10.6 6 4.6 12l6 6" />
  </Glyph>
);

export const IconArrowUp = (p: P) => (
  <Glyph {...p}>
    <path d="M12 19.4V4.6M6 10.6 12 4.6l6 6" />
  </Glyph>
);

export const IconCheck = (p: P) => (
  <Glyph {...p}>
    <path d="M5 12.6 9.6 17.2 19.2 7" />
  </Glyph>
);

export const IconSearch = (p: P) => (
  <Glyph {...p}>
    <circle cx="11" cy="11" r="6.6" />
    <path d="M15.9 15.9 20.4 20.4" />
  </Glyph>
);

export const IconPlay = (p: P) => (
  <Glyph {...p}>
    <path d="M8.8 6.4 18 12l-9.2 5.6Z" />
  </Glyph>
);

export const IconPlus = (p: P) => (
  <Glyph {...p}>
    <path d="M12 6.2v11.6M6.2 12h11.6" />
  </Glyph>
);

export const IconClose = (p: P) => (
  <Glyph {...p}>
    <path d="M6.6 6.6 17.4 17.4M17.4 6.6 6.6 17.4" />
  </Glyph>
);

export const IconRotate = (p: P) => (
  <Glyph {...p}>
    <path d="M20 12a8 8 0 1 1-2.6-5.9" />
    <path d="M20.2 4.6v4.4h-4.4" />
  </Glyph>
);

export const IconCopy = (p: P) => (
  <Glyph {...p}>
    <rect x="8.6" y="8.6" width="10.9" height="10.9" rx="2.5" />
    <path d="M15.4 5.6H6.9A2.5 2.5 0 0 0 4.4 8.1v8.5" />
  </Glyph>
);

export const IconLock = (p: P) => (
  <Glyph {...p}>
    <rect x="5" y="10.4" width="14" height="9.6" rx="2.5" />
    <path d="M8.4 10.4V8a3.6 3.6 0 0 1 7.2 0v2.4" />
    <path d="M12 14.4v2" />
  </Glyph>
);

export const IconBolt = (p: P) => (
  <Glyph {...p}>
    <path d="M13.6 3.4 6.4 13.6h5.2L10.4 20.6l7.2-10.2h-5.2Z" />
  </Glyph>
);

export const IconOffline = (p: P) => (
  <Glyph {...p}>
    <path d="M4.2 9.2a11 11 0 0 1 5.4-2.8M14.4 6.4a11 11 0 0 1 5.4 2.8" />
    <path d="M8.4 13a5.6 5.6 0 0 1 7.2 0" />
    <circle cx="12" cy="17.4" r="0.9" fill="currentColor" stroke="none" />
    <path d="M3.8 3.8 20.2 20.2" />
  </Glyph>
);

export const IconEyeOff = (p: P) => (
  <Glyph {...p}>
    <path d="M4 12Q12 5.5 20 12Q12 18.5 4 12Z" />
    <circle cx="12" cy="12" r="2.2" />
    <path d="M4.2 4.2 19.8 19.8" />
  </Glyph>
);

export const IconDisk = (p: P) => (
  <Glyph {...p}>
    <rect x="3.5" y="6.5" width="17" height="11" rx="2.5" />
    <path d="M7.4 14.6h.01M11 14.6h6" />
  </Glyph>
);

/* ── page lookup ───────────────────────────────────────── */
export const PAGE_ICON: Record<string, (p: P) => ReactNode> = {
  "": IconHome,
  index: IconGrid,
  features: IconChip,
  playground: IconTerminal,
  models: IconLayers,
  benchmarks: IconBars,
  privacy: IconShield,
  cloud: IconCloud,
  support: IconHelp,
  download: IconDownload,
  company: IconPeople,
  thanks: IconCheck,
  notfound: IconClose,
};
