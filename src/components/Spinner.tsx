export function Spinner({ label = "Loading" }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-3 py-16 text-muted" role="status">
      <span
        className="size-6 rounded-full border-2 border-line border-t-brand animate-spin"
        aria-hidden="true"
      />
      <span className="text-sm">{label}…</span>
    </div>
  );
}

export function PageSpinner() {
  return (
    <div className="min-h-[60vh] grid place-items-center">
      <Spinner />
    </div>
  );
}

export default Spinner;
