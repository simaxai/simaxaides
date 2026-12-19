import { useMemo, useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../lib/auth";
import { ApiError } from "../lib/api";
import Logo from "../components/Logo";
import { PASSWORD_RULES, USERNAME_RE } from "../lib/constants";

export function Register() {
  const { user, loading, register } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [password, setPassword] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  if (!loading && user) return <Navigate to="/" replace />;

  const usernameOk = USERNAME_RE.test(username) && !/^[._]/.test(username) && !username.includes("..");
  const passwordChecks = useMemo(() => PASSWORD_RULES.map((r) => ({ ...r, ok: r.test(password) })), [password]);
  const passwordOk = passwordChecks.every((c) => c.ok);
  const canSubmit = email.includes("@") && usernameOk && displayName.trim().length >= 2 && passwordOk && agreed && !busy;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setFieldErrors({});
    try {
      await register({
        email: email.trim(),
        username: username.trim().toLowerCase(),
        displayName: displayName.trim(),
        password,
      });
      navigate("/verify", { replace: true });
    } catch (err) {
      if (err instanceof ApiError && err.issues?.length) {
        const map: Record<string, string> = {};
        for (const issue of err.issues) map[issue.path] = issue.message;
        setFieldErrors(map);
      }
      setError(err instanceof ApiError ? err.message : "Could not create account");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen grid place-items-center px-4 py-10 bg-cloud">
      <div className="w-full max-w-[400px]">
        <div className="flex justify-center mb-6">
          <Logo size={40} />
        </div>

        <div className="bg-white border border-line rounded-2xl p-7 shadow-sm">
          <p className="text-center text-[15px] font-medium text-sub">
            Real people only. Sign up with your real email.
          </p>

          <form onSubmit={submit} className="mt-6 space-y-3.5">
            <Input label="Email" value={email} onChange={setEmail} type="email" autoComplete="email" required error={fieldErrors.email} hint="Used once to verify you're human. Never shown publicly." />
            <Input
              label="Username"
              value={username}
              onChange={(v) => setUsername(v.toLowerCase())}
              type="text"
              autoComplete="username"
              required
              error={fieldErrors.username}
              hint="3–30 chars: a–z, 0–9, . and _"
            />
            <Input label="Display name" value={displayName} onChange={setDisplayName} type="text" autoComplete="name" required error={fieldErrors.displayName} />

            <label className="block">
              <span className="block text-[13px] font-medium text-sub mb-1.5">Password</span>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="new-password"
                required
                className="w-full rounded-lg border border-line bg-cloud px-3.5 py-2.5 text-sm focus:bg-white focus:border-brand transition-colors"
              />
              {password && (
                <span className="mt-1.5 flex flex-wrap gap-x-3 gap-y-0.5 text-[11.5px]">
                  {passwordChecks.map((c) => (
                    <span key={c.label} className={c.ok ? "text-success" : "text-muted"}>
                      {c.ok ? "✓" : "○"} {c.label}
                    </span>
                  ))}
                </span>
              )}
              {fieldErrors.password && <span className="block mt-1 text-xs text-danger">{fieldErrors.password}</span>}
            </label>

            <label className="flex items-start gap-2.5 text-[13px] text-sub cursor-pointer">
              <input
                type="checkbox"
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
                className="mt-0.5 accent-brand"
                required
              />
              <span>
                I agree to the{" "}
                <Link to="/rules" target="_blank" className="text-brand font-medium underline underline-offset-2">
                  Rules &amp; Safety guidelines
                </Link>{" "}
                — one account per person, no fake identities, no automation.
              </span>
            </label>

            {error && <p className="text-sm text-danger">{error}</p>}

            <button
              type="submit"
              disabled={!canSubmit}
              className="w-full rounded-lg brand-gradient text-white font-semibold text-sm py-2.5 disabled:opacity-60 hover:opacity-95 transition-opacity"
            >
              {busy ? "Creating account…" : "Create account"}
            </button>
          </form>

          <p className="mt-5 text-center text-sm text-muted">
            Already have an account?{" "}
            <Link to="/login" className="text-brand font-semibold hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

function Input({
  label,
  value,
  onChange,
  type,
  autoComplete,
  required,
  hint,
  error,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type: string;
  autoComplete?: string;
  required?: boolean;
  hint?: string;
  error?: string;
}) {
  return (
    <label className="block">
      <span className="block text-[13px] font-medium text-sub mb-1.5">{label}</span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        autoComplete={autoComplete}
        required={required}
        className="w-full rounded-lg border border-line bg-cloud px-3.5 py-2.5 text-sm text-ink placeholder:text-muted focus:bg-white focus:border-brand transition-colors"
      />
      {hint && !error && <span className="block mt-1 text-[11.5px] text-muted">{hint}</span>}
      {error && <span className="block mt-1 text-xs text-danger">{error}</span>}
    </label>
  );
}

export default Register;
