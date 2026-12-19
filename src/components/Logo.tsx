export function Logo({ size = 28, withWordmark = true }: { size?: number; withWordmark?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
        <defs>
          <linearGradient id="simaxa-g" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#6366f1" />
            <stop offset="1" stopColor="#a855f7" />
          </linearGradient>
        </defs>
        <rect width="32" height="32" rx="9" fill="url(#simaxa-g)" />
        <circle cx="16" cy="16" r="7" fill="none" stroke="white" strokeWidth="2.6" />
        <circle cx="16" cy="16" r="2.4" fill="white" />
      </svg>
      {withWordmark && (
        <span className="text-[22px] font-semibold tracking-tight text-ink">Simaxa</span>
      )}
    </span>
  );
}

export default Logo;
