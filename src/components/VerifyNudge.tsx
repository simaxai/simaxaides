import { Link } from "react-router-dom";
import { useAuth } from "../lib/auth";
import { api } from "../lib/api";
import { useState } from "react";

/** Prompts a verified-email action from anywhere in the app. */
export function VerifyNudge() {
  const { user, reload } = useAuth();
  const [sending, setSending] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  if (!user || user.verified) return null;

  const resend = async () => {
    setSending(true);
    setMsg(null);
    try {
      const data = await api.post<{ devCode?: string }>("/api/auth/resend-code");
      setMsg(data.devCode ? `New code (dev mode): ${data.devCode}` : "Code sent — check your inbox.");
    } catch (e: any) {
      setMsg(e.message);
    } finally {
      setSending(false);
      void reload();
    }
  };

  return (
    <div className="bg-warn-bg border-b border-warn/20 text-warn">
      <div className="mx-auto max-w-3xl px-4 py-2.5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[13px]">
        <span className="font-medium">Verify your email to post, comment and follow.</span>
        <Link to="/verify" className="font-semibold underline underline-offset-2">
          Enter code
        </Link>
        <button
          onClick={resend}
          disabled={sending}
          className="font-medium underline underline-offset-2 disabled:opacity-50"
        >
          {sending ? "Sending…" : "Resend"}
        </button>
        {msg && <span className="text-warn/80">{msg}</span>}
      </div>
    </div>
  );
}

export default VerifyNudge;
