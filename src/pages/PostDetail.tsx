import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api, ApiError } from "../lib/api";
import { useAuth } from "../lib/auth";
import Avatar from "../components/Avatar";
import ReportButton from "../components/ReportButton";
import Spinner from "../components/Spinner";
import EmptyState from "../components/EmptyState";
import { plural, timeAgo } from "../lib/format";
import type { Post } from "../components/PostCard";

type Comment = {
  id: number;
  body: string;
  createdAt: string;
  canDelete: boolean;
  author: { username: string; displayName: string; avatarUrl: string | null; verified: boolean };
};

export function PostDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const postId = Number(id);

  const [post, setPost] = useState<Post | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [cursor, setCursor] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [liked, setLiked] = useState(false);
  const [likes, setLikes] = useState(0);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const composerRef = useRef<HTMLTextAreaElement>(null);

  const loadPost = useCallback(async () => {
    try {
      const data = await api.get<{ post: Post }>(`/api/posts/${postId}`);
      setPost(data.post);
      setLiked(data.post.likedByMe);
      setLikes(data.post.likeCount);
    } catch (e) {
      if (e instanceof ApiError && e.status === 404) setNotFound(true);
      else setError(e instanceof ApiError ? e.message : "Could not load post");
    } finally {
      setLoading(false);
    }
  }, [postId]);

  const loadComments = useCallback(
    async (cursorId?: number) => {
      try {
        const data = await api.get<{ comments: Comment[]; nextCursor: number | null }>(
          `/api/posts/${postId}/comments`,
          { cursor: cursorId, limit: 20 }
        );
        setComments((prev) => (cursorId ? [...prev, ...data.comments] : data.comments));
        setCursor(data.nextCursor);
      } catch {
        /* comments are non-critical */
      }
    },
    [postId]
  );

  useEffect(() => {
    void loadPost();
    void loadComments();
  }, [loadPost, loadComments]);

  const toggleLike = async () => {
    const next = !liked;
    setLiked(next);
    setLikes((n) => n + (next ? 1 : -1));
    try {
      const res = next
        ? await api.post<{ likeCount: number }>(`/api/posts/${postId}/like`)
        : await api.del<{ likeCount: number }>(`/api/posts/${postId}/like`);
      setLikes(res.likeCount);
    } catch (e) {
      setLiked(!next);
      setLikes((n) => n + (next ? -1 : 1));
      setError(e instanceof ApiError ? e.message : "Could not update like");
    }
  };

  const sendComment = async () => {
    const body = draft.trim();
    if (!body || busy) return;
    setBusy(true);
    setError(null);
    try {
      const res = await api.post<{ comment: Comment }>(`/api/posts/${postId}/comments`, { body });
      setComments((prev) => [res.comment, ...prev]);
      setDraft("");
      setPost((p) => (p ? { ...p, commentCount: p.commentCount + 1 } : p));
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Could not post comment");
    } finally {
      setBusy(false);
    }
  };

  const deleteComment = async (commentId: number) => {
    try {
      await api.del(`/api/posts/${postId}/comments/${commentId}`);
      setComments((prev) => prev.filter((c) => c.id !== commentId));
      setPost((p) => (p ? { ...p, commentCount: Math.max(0, p.commentCount - 1) } : p));
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Could not delete comment");
    }
  };

  const deletePost = async () => {
    if (!confirm("Delete this post permanently?")) return;
    try {
      await api.del(`/api/posts/${postId}`);
      navigate("/", { replace: true });
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Could not delete post");
    }
  };

  if (loading) return <Spinner label="Loading post" />;
  if (notFound) {
    return (
      <EmptyState
        title="Post not found"
        hint="It may have been deleted by its author or removed by moderators."
        action={
          <Link to="/explore" className="inline-block rounded-lg brand-gradient text-white text-sm font-semibold px-5 py-2.5">
            Back to Explore
          </Link>
        }
      />
    );
  }
  if (!post) return <EmptyState title="Something went wrong" hint={error || undefined} />;

  const isMine = post.author.username === user?.username;

  return (
    <div className="max-w-[1000px] mx-auto px-0 sm:px-4 py-0 sm:py-8">
      <div className="bg-white sm:border sm:border-line sm:rounded-xl overflow-hidden grid lg:grid-cols-[minmax(0,1fr)_400px]">
        {/* image */}
        <div className="bg-ink flex items-center justify-center lg:min-h-[540px]">
          <img src={post.imageUrl} alt={post.caption || "Post"} className="w-full max-h-[75vh] object-contain" />
        </div>

        {/* sidebar */}
        <div className="flex flex-col border-l border-line min-h-[480px] max-h-[75vh] lg:max-h-[700px]">
          <header className="flex items-center gap-3 px-4 py-3 border-b border-line">
            <Avatar username={post.author.username} name={post.author.displayName} src={post.author.avatarUrl} size={34} link />
            <Link to={`/u/${post.author.username}`} className="text-sm font-semibold hover:underline flex-1">
              {post.author.username}
            </Link>
            <div className="relative">
              <button
                aria-label="Post options"
                onClick={(e) => {
                  const menu = e.currentTarget.nextElementSibling as HTMLElement;
                  if (menu) menu.classList.toggle("hidden");
                }}
                className="p-1.5 text-muted hover:text-ink"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                  <circle cx="5" cy="12" r="1.8" />
                  <circle cx="12" cy="12" r="1.8" />
                  <circle cx="19" cy="12" r="1.8" />
                </svg>
              </button>
              <div className="hidden absolute right-0 top-8 z-20 bg-white border border-line rounded-xl shadow-lg py-1.5 min-w-40 text-sm">
                <div className="px-3.5 py-1.5">
                  <ReportButton target={{ type: "post", id: post.id }} />
                </div>
                {isMine && (
                  <button onClick={deletePost} className="w-full text-left px-3.5 py-1.5 text-danger hover:bg-cloud">
                    Delete post
                  </button>
                )}
              </div>
            </div>
          </header>

          {/* comments list (caption first) */}
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
            {post.caption && (
              <div className="flex gap-3">
                <Avatar username={post.author.username} name={post.author.displayName} src={post.author.avatarUrl} size={32} link />
                <p className="text-sm leading-relaxed break-words">
                  <Link to={`/u/${post.author.username}`} className="font-semibold mr-1.5 hover:underline">
                    {post.author.username}
                  </Link>
                  <span className="whitespace-pre-wrap">{post.caption}</span>
                  <span className="block text-[11px] text-muted mt-0.5">{timeAgo(post.createdAt)}</span>
                </p>
              </div>
            )}

            {comments.length === 0 && !post.caption && (
              <p className="text-sm text-muted text-center py-6">No comments yet. Say something kind.</p>
            )}

            {comments.map((c) => (
              <div key={c.id} className="flex gap-3 group">
                <Avatar username={c.author.username} name={c.author.displayName} src={c.author.avatarUrl} size={32} link />
                <div className="min-w-0 flex-1">
                  <p className="text-sm leading-relaxed break-words">
                    <Link to={`/u/${c.author.username}`} className="font-semibold mr-1.5 hover:underline">
                      {c.author.username}
                    </Link>
                    {c.body}
                    <span className="block text-[11px] text-muted mt-0.5 flex items-center gap-2">
                      {timeAgo(c.createdAt)}
                      {c.canDelete && (
                        <button onClick={() => deleteComment(c.id)} className="text-danger opacity-0 group-hover:opacity-100 transition-opacity">
                          Delete
                        </button>
                      )}
                    </span>
                  </p>
                </div>
              </div>
            ))}

            {cursor && (
              <button onClick={() => void loadComments(cursor)} className="block mx-auto text-xs text-brand font-medium hover:underline">
                Load older comments
              </button>
            )}
          </div>

          {/* actions + composer */}
          <div className="border-t border-line px-4 py-3 space-y-2.5">
            <div className="flex items-center gap-1 -ml-1.5">
              <button onClick={toggleLike} aria-label={liked ? "Unlike" : "Like"} aria-pressed={liked} className="p-1.5 rounded-full hover:bg-cloud active:scale-90 transition-transform">
                <svg width="24" height="24" viewBox="0 0 24 24" fill={liked ? "#e5484d" : "none"} stroke={liked ? "#e5484d" : "currentColor"} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 20s-7.5-4.6-7.5-10A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 7.5 3c0 5.4-7.5 10-7.5 10Z" />
                </svg>
              </button>
              <button onClick={() => composerRef.current?.focus()} aria-label="Focus comment box" className="p-1.5 rounded-full hover:bg-cloud">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20.5 11.5a8 8 0 0 1-11.6 7.1L4 20l1.4-4.4A8 8 0 1 1 20.5 11.5Z" />
                </svg>
              </button>
            </div>

            <div className="text-sm font-semibold">{plural(likes, "like")}</div>
            <div className="text-[11px] text-muted">{timeAgo(post.createdAt)}</div>

            {error && <p className="text-xs text-danger">{error}</p>}

            <div className="flex items-end gap-2 pt-1">
              <textarea
                ref={composerRef}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    void sendComment();
                  }
                }}
                rows={1}
                maxLength={500}
                placeholder={user && !user.verified ? "Verify your email to comment…" : "Add a comment…"}
                disabled={!!user && !user.verified}
                className="flex-1 resize-none rounded-full border border-line bg-cloud px-4 py-2.5 text-sm focus:bg-white focus:border-brand disabled:opacity-60"
              />
              <button
                onClick={sendComment}
                disabled={!draft.trim() || busy || !!(!user?.verified)}
                className="text-sm font-semibold text-brand disabled:opacity-40 hover:text-brand-deep pb-2.5"
              >
                {busy ? "…" : "Post"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default PostDetail;
