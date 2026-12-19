import { useState } from "react";
import { api, ApiError } from "../lib/api";
import { useAuth } from "../lib/auth";

export function FollowButton({
  username,
  following: initial,
  onChange,
  size = "md",
}: {
  username: string;
  following: boolean;
  onChange?: (following: boolean) => void;
  size?: "sm" | "md";
}) {
  const { user } = useAuth();
  const [following, setFollowing] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!user || user.username === username) return null;

  const toggle = async () => {
    setBusy(true);
    setError(null);
    const next = !following;
    setFollowing(next); // optimistic
    try {
      if (next) await api.post(`/api/users/${username}/follow`);
      else await api.del(`/api/users/${username}/follow`);
      onChange?.(next);
    } catch (e) {
      setFollowing(!next);
      setError(e instanceof ApiError ? e.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  };

  return (
    <span className="inline-flex flex-col items-start gap-1">
      <button
        onClick={toggle}
        disabled={busy}
        className={[
          "rounded-lg font-semibold transition-colors disabled:opacity-60",
          size === "sm" ? "px-3.5 py-1.5 text-[13px]" : "px-5 py-2 text-sm",
          following
            ? "bg-cloud text-ink border border-line hover:border-muted"
            : "brand-gradient text-white hover:opacity-90",
        ].join(" ")}
      >
        {following ? "Following" : "Follow"}
      </button>
      {error && <span className="text-xs text-danger">{error}</span>}
    </span>
  );
}

export default FollowButton;
