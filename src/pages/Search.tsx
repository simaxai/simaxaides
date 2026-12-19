import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { api } from "../lib/api";
import Avatar from "../components/Avatar";
import FollowButton from "../components/FollowButton";
import EmptyState from "../components/EmptyState";
import { useAuth } from "../lib/auth";

type Result = {
  id: number;
  username: string;
  displayName: string;
  bio: string;
  avatarUrl: string | null;
  verified: boolean;
  isFollowing: boolean;
};

export function Search() {
  const [params, setParams] = useSearchParams();
  const q = params.get("q") || "";
  const { user } = useAuth();
  const [query, setQuery] = useState(q);
  const [results, setResults] = useState<Result[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  // Debounced search → URL (shareable, back-button friendly)
  useEffect(() => {
    const t = setTimeout(() => {
      const next = query.trim();
      if (next === q) return;
      setParams(next ? { q: next } : {}, { replace: true });
    }, 300);
    return () => clearTimeout(t);
  }, [query]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!q) {
      setResults([]);
      setSearched(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    api
      .get<{ users: Result[] }>("/api/users/search", { q })
      .then((d) => {
        if (!cancelled) {
          setResults(d.users);
          setSearched(true);
        }
      })
      .catch(() => {})
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [q]);

  return (
    <div className="max-w-[600px] mx-auto px-4 py-6 sm:py-10">
      <h1 className="text-xl font-semibold mb-4">Search</h1>

      <div className="relative">
        <svg
          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        >
          <circle cx="11" cy="11" r="6.5" />
          <path d="m16 16 4.5 4.5" />
        </svg>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search people by name or @username"
          autoFocus
          className="w-full rounded-full border border-line bg-white pl-11 pr-4 py-3 text-sm focus:border-brand transition-colors"
          aria-label="Search users"
        />
      </div>

      <div className="mt-5 bg-white border border-line rounded-2xl overflow-hidden">
        {!q ? (
          <EmptyState title="Find real people" hint="Search for a name or @username. Every account on Simaxa belongs to a verified human — no bots, no fan pages, no fakes." />
        ) : loading ? (
          <p className="py-8 text-center text-sm text-muted">Searching…</p>
        ) : results.length === 0 ? (
          <EmptyState
            title={searched ? `No results for “${q}”` : "Searching…"}
            hint={searched ? "Check the spelling, or try a different name." : undefined}
          />
        ) : (
          <ul className="divide-y divide-line">
            {results.map((u) => (
              <li key={u.id} className="flex items-center gap-3.5 px-4 py-3.5">
                <Avatar username={u.username} name={u.displayName} src={u.avatarUrl} size={44} link />
                <div className="min-w-0 flex-1">
                  <Link to={`/u/${u.username}`} className="text-sm font-semibold hover:underline flex items-center gap-1.5">
                    {u.username}
                    {u.verified && <span title="Verified" className="text-brand">✓</span>}
                  </Link>
                  <p className="text-[13px] text-sub truncate">{u.displayName}</p>
                  {u.bio && <p className="text-[12px] text-muted truncate">{u.bio}</p>}
                </div>
                {u.username !== user?.username && (
                  <FollowButton username={u.username} following={u.isFollowing} size="sm" />
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default Search;
