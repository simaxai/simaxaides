import { useState } from "react";
import { Link } from "react-router-dom";
import Avatar from "./Avatar";
import ReportButton from "./ReportButton";
import { api, ApiError } from "../lib/api";
import { useAuth } from "../lib/auth";
import { plural, timeAgo } from "../lib/format";

export type Post = {
  id: number;
  imageUrl: string;
  caption: string | null;
  createdAt: string;
  likeCount: number;
  commentCount: number;
  likedByMe: boolean;
  canDelete: boolean;
  author: {
    username: string;
    displayName: string;
    avatarUrl: string | null;
    verified: boolean;
  };
};

export function PostCard({ post, onChanged }: { post: Post; onChanged?: (p: Post) => void }) {
  const { user } = useAuth();
  const [liked, setLiked] = useState(post.likedByMe);
  const [likes, setLikes] = useState(post.likeCount);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [menu, setMenu] = useState(false);

  const toggleLike = async () => {
    if (busy) return;
    setBusy(true);
    const next = !liked;
    setLiked(next);
    setLikes((n) => n + (next ? 1 : -1));
    try {
      const res = next
        ? await api.post<{ likeCount: number }>(`/api/posts/${post.id}/like`)
        : await api.del<{ likeCount: number }>(`/api/posts/${post.id}/like`);
      setLikes(res.likeCount);
      onChanged?.({ ...post, likedByMe: next, likeCount: res.likeCount });
    } catch (e) {
      setLiked(!next);
      setLikes((n) => n + (next ? -1 : 1));
      setError(e instanceof ApiError ? e.message : "Could not update like");
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    if (!confirm("Delete this post permanently?")) return;
    try {
      await api.del(`/api/posts/${post.id}`);
      onChanged?.({ ...post, id: -1 }); // signal removal
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Could not delete post");
    }
  };

  return (
    <article className="bg-white border border-line rounded-xl overflow-hidden max-w-[500px] mx-auto w-full">
      {/* header */}
      <header className="flex items-center gap-3 px-3.5 py-3">
        <Avatar username={post.author.username} name={post.author.displayName} src={post.author.avatarUrl} size={36} link />
        <div className="min-w-0 flex-1 leading-tight">
          <Link to={`/u/${post.author.username}`} className="text-sm font-semibold hover:underline">
            {post.author.username}
          </Link>
          <div className="text-[11px] text-muted">{timeAgo(post.createdAt)}</div>
        </div>

        <div className="relative">
          <button
            onClick={() => setMenu((m) => !m)}
            aria-label="Post options"
            className="p-1.5 rounded-full text-muted hover:bg-cloud"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <circle cx="5" cy="12" r="1.8" />
              <circle cx="12" cy="12" r="1.8" />
              <circle cx="19" cy="12" r="1.8" />
            </svg>
          </button>
          {menu && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setMenu(false)} />
              <div className="absolute right-0 top-9 z-20 bg-white border border-line rounded-xl shadow-lg py-1.5 min-w-40 text-sm">
                <div className="px-3.5 py-1.5" onClick={() => setMenu(false)}>
                  <ReportButton target={{ type: "post", id: post.id }} />
                </div>
                {post.canDelete && (
                  <button
                    onClick={remove}
                    className="w-full text-left px-3.5 py-1.5 text-danger hover:bg-cloud"
                  >
                    Delete post
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </header>

      {/* image */}
      <Link to={`/p/${post.id}`} className="block bg-cloud">
        <img
          src={post.imageUrl}
          alt={post.caption?.slice(0, 100) || `Post by ${post.author.username}`}
          className="w-full max-h-[560px] object-cover"
          loading="lazy"
        />
      </Link>

      {/* actions */}
      <div className="px-3 pt-2.5 pb-1 flex items-center gap-1">
        <button
          onClick={toggleLike}
          aria-label={liked ? "Unlike" : "Like"}
          aria-pressed={liked}
          className="p-1.5 rounded-full hover:bg-cloud transition-transform active:scale-90"
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill={liked ? "#e5484d" : "none"}
            stroke={liked ? "#e5484d" : "currentColor"}
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 20s-7.5-4.6-7.5-10A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 7.5 3c0 5.4-7.5 10-7.5 10Z" />
          </svg>
        </button>
        <Link
          to={`/p/${post.id}`}
          aria-label="Comment"
          className="p-1.5 rounded-full hover:bg-cloud"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20.5 11.5a8 8 0 0 1-11.6 7.1L4 20l1.4-4.4A8 8 0 1 1 20.5 11.5Z" />
          </svg>
        </Link>
        <span className="ml-auto pr-1.5 text-[11px] text-muted">
          {user?.role === "admin" ? "Moderator view" : ""}
        </span>
      </div>

      {/* meta */}
      <div className="px-3.5 pb-3.5 text-sm">
        <div className="font-semibold">{plural(likes, "like")}</div>
        {post.caption && (
          <p className="mt-1 leading-snug whitespace-pre-wrap break-words">
            <Link to={`/u/${post.author.username}`} className="font-semibold mr-1.5 hover:underline">
              {post.author.username}
            </Link>
            {post.caption}
          </p>
        )}
        {post.commentCount > 0 && (
          <Link to={`/p/${post.id}`} className="block mt-1.5 text-muted hover:text-sub">
            View {plural(post.commentCount, "comment")}
          </Link>
        )}
        {error && <p className="mt-1.5 text-xs text-danger">{error}</p>}
      </div>
    </article>
  );
}

/** Feed helper: a deleted post signals id === -1 so lists can filter it out. */
export function isRemoved(p: Post) {
  return p.id === -1;
}

export default PostCard;
