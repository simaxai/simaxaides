import { useEffect, useRef, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { useAuth } from "../lib/auth";
import { api, ApiError } from "../lib/api";
import Logo from "../components/Logo";

export function Verify() {
  const { user, loading, reload, logout } = useAuth();
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [resent, setResent] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  if (user.verified) return <Navigate to="/" replace />;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (code.length !== 6) return;
    setBusy(true);
    setError(null);
    try {
      await api.post("/api/auth/verify-email", { code });
      await reload();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Verification failed");
      setCode("");
      inputRef.current?.focus();
    } finally {
      setBusy(false);
    }
  };

  const resend = async () => {
    setResent(null);
    setError(null);
    try {
      const data = await api.post<{ devCode?: string }>("/api/auth/resend-code");
      setResent(data.devCode ? `Development mode — your new code is ${data.devCode}` : "A new code is on its way to your inbox.");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not resend code");
    }
  };

  return (
    <div className="min-h-[70vh] grid place-items-center px-4 py-12">
      <div className="w-full max-w-[400px] text-center">
        <div className="flex justify-center mb-5">
          <Logo size={36} />
        </div>

        <div className="bg-white border border-line rounded-2xl p-7 shadow-sm text-left">
          <div className="mx-auto mb-4 size-12 rounded-full bg-warn-bg grid place-items-center">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#b54708" strokeWidth="1.9" strokeLinecap="round">
              <rect x="3" y="5" width="18" height="14" rx="2.5" />
              <path d="m4 7 8 6 8-6" />
            </svg>
          </div>

          <h1 className="text-lg font-semibold text-center">Verify your email</h1>
          <p className="mt-1.5 text-sm text-sub text-center leading-relaxed">
            We sent a 6-digit code to <span className="font-medium text-ink">{user.username}</span>'s email.
            Verification is required before you can post, comment or follow.
          </p>

          <form onSubmit={submit} className="mt-5">
            <input
              ref={inputRef}
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
              inputMode="numeric"
              autoComplete="one-time-code"
              placeholder="123456"
              aria-label="Verification code"
              className="w-full text-center tracking-[0.45em] font-semibold text-xl rounded-lg border border-line bg-cloud px-3 py-3 focus:bg-white focus:border-brand transition-colors"
            />
            {error && <p className="mt-2.5 text-sm text-danger text-center">{error}</p>}
            {resent && <p className="mt-2.5 text-sm text-success text-center">{resent}</p>}

            <button
              type="submit"
              disabled={busy || code.length !== 6}
              className="mt-4 w-full rounded-lg brand-gradient text-white font-semibold text-sm py-2.5 disabled:opacity-60"
            >
              {busy ? "Verifying…" : "Verify account"}
            </button>
          </form>

          <div className="mt-4 flex items-center justify-between text-[13px]">
            <button onClick={resend} className="text-brand font-medium hover:underline">
              Resend code
            </button>
            <button
              onClick={async () => {
                await logout();
                window.location.href = "/login";
              }}
              className="text-muted hover:text-sub"
            >
              Use a different account
            </button>
          </div>
        </div>

        <p className="mt-4 text-[13px] text-muted">
          <Link to="/rules" className="underline underline-offset-2 hover:text-sub">
            Why we verify — the Simaxa rules
          </Link>
        </p>
      </div>
    </div>
  );
}

export default Verify;
