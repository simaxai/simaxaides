import type { ReactNode } from "react";

export function EmptyState({
  title,
  hint,
  action,
}: {
  title: string;
  hint?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mx-auto max-w-md py-16 px-6 text-center">
      <div className="mx-auto mb-4 size-14 rounded-2xl brand-gradient grid place-items-center">
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round">
          <circle cx="12" cy="12" r="9" />
          <circle cx="12" cy="12" r="3.2" />
        </svg>
      </div>
      <h2 className="text-lg font-semibold text-ink">{title}</h2>
      {hint && <p className="mt-1.5 text-sm leading-relaxed text-sub">{hint}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export default EmptyState;
