import { useState } from "react";
import { api, ApiError } from "../lib/api";
import { REPORT_REASONS } from "../lib/constants";

type Target = { type: "post" | "comment" | "user"; id: number };

/** Small modal used for reporting content or users. */
export function ReportButton({ target, label = "Report" }: { target: Target; label?: string }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<string>(REPORT_REASONS[0]);
  const [details, setDetails] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">("idle");
  const [error, setError] = useState("");

  const submit = async () => {
    setState("busy");
    setError("");
    try {
      await api.post("/api/reports", {
        targetType: target.type,
        targetId: target.id,
        reason,
        details: details.trim() || undefined,
      });
      setState("done");
    } catch (e) {
      setState("error");
      setError(e instanceof ApiError ? e.message : "Could not send report");
    }
  };

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="text-xs font-medium text-muted hover:text-danger transition-colors"
      >
        {label}
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 bg-ink/40 grid place-items-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Report content"
          onClick={() => state !== "busy" && setOpen(false)}
        >
          <div
            className="bg-white rounded-2xl w-full max-w-sm p-5 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            {state === "done" ? (
              <>
                <h3 className="text-base font-semibold">Report received</h3>
                <p className="mt-1.5 text-sm text-sub">
                  Our moderators review every report. Thank you for keeping Simaxa safe.
                </p>
                <button
                  onClick={() => setOpen(false)}
                  className="mt-4 w-full rounded-lg bg-ink text-white text-sm font-semibold py-2.5"
                >
                  Done
                </button>
              </>
            ) : (
              <>
                <h3 className="text-base font-semibold">Report this {target.type}</h3>
                <p className="mt-1 text-sm text-sub">Why are you reporting it?</p>

                <div className="mt-3 space-y-1">
                  {REPORT_REASONS.map((r) => (
                    <label
                      key={r}
                      className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm cursor-pointer hover:bg-cloud"
                    >
                      <input
                        type="radio"
                        name="reason"
                        value={r}
                        checked={reason === r}
                        onChange={() => setReason(r)}
                        className="accent-brand"
                      />
                      <span className="capitalize">{r}</span>
                    </label>
                  ))}
                </div>

                <textarea
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  maxLength={500}
                  rows={2}
                  placeholder="Optional details"
                  className="mt-3 w-full rounded-lg border border-line px-3 py-2 text-sm resize-none focus:border-brand"
                />

                {state === "error" && <p className="mt-2 text-xs text-danger">{error}</p>}

                <div className="mt-4 flex gap-2">
                  <button
                    onClick={() => setOpen(false)}
                    className="flex-1 rounded-lg border border-line text-sm font-semibold py-2.5"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={submit}
                    disabled={state === "busy"}
                    className="flex-1 rounded-lg bg-danger text-white text-sm font-semibold py-2.5 disabled:opacity-60"
                  >
                    {state === "busy" ? "Sending…" : "Submit report"}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}

export default ReportButton;
