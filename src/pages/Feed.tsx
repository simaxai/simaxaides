import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../lib/api";
import PostCard, { type Post, isRemoved } from "../components/PostCard";
import Spinner from "../components/Spinner";
import EmptyState from "../components/EmptyState";

export function Feed() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [cursor, setCursor] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (cursorId?: number) => {
    try {
      const data = await api.get<{ posts: Post[]; nextCursor: number | null }>("/api/posts/feed", {
        cursor: cursorId,
        limit: 8,
      });
      setPosts((prev) => (cursorId ? [...prev, ...data.posts] : data.posts));
      setCursor(data.nextCursor);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const onPostChanged = (updated: Post) => {
    if (isRemoved(updated)) setPosts((prev) => prev.filter((p) => p.id !== updated.id && updated.id !== -1));
    else setPosts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
  };

  return (
    <div className="max-w-[500px] mx-auto px-3 sm:px-4 py-5 sm:py-8">
      <h1 className="sr-only">Home feed</h1>

      {loading ? (
        <Spinner label="Loading your feed" />
      ) : error ? (
        <EmptyState title="Couldn't load your feed" hint={error} />
      ) : posts.length === 0 ? (
        <EmptyState
          title="Your feed is quiet"
          hint="You're not following anyone yet — head to Explore to find real people worth following. Simaxa ships with zero fake accounts, so every face here is a verified human."
          action={
            <Link
              to="/explore"
              className="inline-block rounded-lg brand-gradient text-white text-sm font-semibold px-5 py-2.5"
            >
              Explore Simaxa
            </Link>
          }
        />
      ) : (
        <>
          <div className="space-y-5">
            {posts.map((p) => (
              <PostCard key={p.id} post={p} onChanged={onPostChanged} />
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
              <p className="text-sm text-muted">You're all caught up.</p>
            )}
          </div>
        </>
      )}
    </div>
  );
}

export default Feed;
