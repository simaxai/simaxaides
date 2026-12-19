import { useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../lib/auth";
import { ApiError } from "../lib/api";
import Logo from "../components/Logo";

export function Login() {
  const { user, loading, login } = useAuth();
  const navigate = useNavigate();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (!loading && user) return <Navigate to="/" replace />;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await login(identifier.trim(), password);
      navigate("/", { replace: true });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not sign in");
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
          <h1 className="text-center text-[15px] font-medium text-sub">
            Sign in to see real people's moments.
          </h1>

          <form onSubmit={submit} className="mt-6 space-y-3.5">
            <Field
              label="Email or username"
              value={identifier}
              onChange={setIdentifier}
              type="text"
              autoComplete="username"
              required
            />
            <Field label="Password" value={password} onChange={setPassword} type="password" autoComplete="current-password" required />

            {error && <p className="text-sm text-danger">{error}</p>}

            <button
              type="submit"
              disabled={busy || !identifier || !password}
              className="w-full rounded-lg brand-gradient text-white font-semibold text-sm py-2.5 disabled:opacity-60 hover:opacity-95 transition-opacity"
            >
              {busy ? "Signing in…" : "Sign in"}
            </button>
          </form>

          <p className="mt-5 text-center text-sm text-muted">
            Don't have an account?{" "}
            <Link to="/register" className="text-brand font-semibold hover:underline">
              Sign up
            </Link>
          </p>
        </div>

        <p className="mt-4 text-center text-[13px] text-muted leading-relaxed">
          One human, one account. Every signup is email-verified —{" "}
          <Link to="/rules" className="underline underline-offset-2 hover:text-sub">
            read the rules
          </Link>
          .
        </p>
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  type,
  autoComplete,
  required,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type: string;
  autoComplete?: string;
  required?: boolean;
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
    </label>
  );
}

export default Login;
