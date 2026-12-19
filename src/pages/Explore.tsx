import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../lib/api";
import type { Post } from "../components/PostCard";
import Spinner from "../components/Spinner";
import EmptyState from "../components/EmptyState";
import Avatar from "../components/Avatar";
import { plural } from "../lib/format";

export function Explore() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [cursor, setCursor] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  const load = useCallback(async (cursorId?: number) => {
    try {
      const data = await api.get<{ posts: Post[]; nextCursor: number | null }>("/api/posts/explore", {
        cursor: cursorId,
        limit: 12,
      });
      setPosts((prev) => (cursorId ? [...prev, ...data.posts] : data.posts));
      setCursor(data.nextCursor);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div className="max-w-[935px] mx-auto px-3 sm:px-4 py-5 sm:py-8">
      <div className="flex items-baseline justify-between mb-4">
        <h1 className="text-xl font-semibold">Explore</h1>
        <p className="text-[13px] text-muted">Recent posts from verified humans</p>
      </div>

      {loading ? (
        <Spinner label="Loading Explore" />
      ) : posts.length === 0 ? (
        <EmptyState
          title="No posts yet"
          hint="Simaxa launches with zero fake accounts and zero seeded content. When the first real person posts, it will appear here."
        />
      ) : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-1 sm:gap-1.5">
            {posts.map((p) => (
              <Link
                key={p.id}
                to={`/p/${p.id}`}
                className="group relative aspect-square overflow-hidden bg-cloud rounded-lg sm:rounded-xl"
              >
                <img
                  src={p.imageUrl}
                  alt={p.caption?.slice(0, 80) || `Post by ${p.author.username}`}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-ink/0 group-hover:bg-ink/45 transition-colors hidden sm:flex items-center justify-center gap-5 text-white opacity-0 group-hover:opacity-100">
                  <span className="flex items-center gap-1.5 font-semibold text-sm">
                    <HeartMini /> {plural(p.likeCount, "like")}
                  </span>
                  <span className="flex items-center gap-1.5 font-semibold text-sm">
                    <ChatMini /> {plural(p.commentCount, "comment")}
                  </span>
                </div>
              </Link>
            ))}
          </div>

          <div className="mt-6 text-center">
            {cursor ? (
              <button
                onClick={() => {
                  setLoadingMore(true);
                  void load(cursor);
                }}
                disabled={loadingMore}
                className="rounded-lg border border-line bg-white px-5 py-2.5 text-sm font-semibold hover:border-muted disabled:opacity-60"
              >
                {loadingMore ? "Loading…" : "Load more"}
              </button>
            ) : (
              <p className="text-sm text-muted">That's everything so far.</p>
            )}
          </div>
        </>
      )}

      {/* Fresh accounts row */}
      <section className="mt-10 border-t border-line pt-6">
        <h2 className="text-sm font-semibold text-sub mb-3">People on Simaxa</h2>
        <RecentAccounts />
      </section>
    </div>
  );
}

function RecentAccounts() {
  const [users, setUsers] = useState<{ username: string; displayName: string; avatarUrl: string | null; verified: boolean }[]>([]);
  useEffect(() => {
    api.get<{ users: typeof users }>("/api/users").then((d) => setUsers(d.users.slice(0, 8))).catch(() => {});
  }, []);
  if (!users.length) return <p className="text-sm text-muted">Be the first — create your account and say hello.</p>;
  return (
    <div className="flex gap-5 overflow-x-auto pb-2">
      {users.map((u) => (
        <Link key={u.username} to={`/u/${u.username}`} className="flex flex-col items-center gap-2 min-w-20">
          <Avatar username={u.username} name={u.displayName} src={u.avatarUrl} size={64} />
          <span className="text-xs font-medium truncate max-w-24">{u.username}</span>
        </Link>
      ))}
    </div>
  );
}

function HeartMini() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 20s-7.5-4.6-7.5-10A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 7.5 3c0 5.4-7.5 10-7.5 10Z" />
    </svg>
  );
}
function ChatMini() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M20.5 11.5a8 8 0 0 1-11.6 7.1L4 20l1.4-4.4A8 8 0 1 1 20.5 11.5Z" />
    </svg>
  );
}

export default Explore;
