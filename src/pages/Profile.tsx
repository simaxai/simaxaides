import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api, ApiError } from "../lib/api";
import { useAuth } from "../lib/auth";
import Avatar from "../components/Avatar";
import FollowButton from "../components/FollowButton";
import ReportButton from "../components/ReportButton";
import Spinner from "../components/Spinner";
import EmptyState from "../components/EmptyState";
import { plural } from "../lib/format";

type ProfileUser = {
  id: number;
  username: string;
  displayName: string;
  bio: string;
  avatarUrl: string | null;
  verified: boolean;
  role: string;
  createdAt: string;
};

type Counts = { posts: number; followers: number; following: number };

type GridPost = { id: number; imageUrl: string; caption: string | null; createdAt: string };

export function Profile() {
  const { username } = useParams();
  const { user: me } = useAuth();

  const [profile, setProfile] = useState<ProfileUser | null>(null);
  const [counts, setCounts] = useState<Counts>({ posts: 0, followers: 0, following: 0 });
  const [isMe, setIsMe] = useState(false);
  const [isFollowing, setIsFollowing] = useState(false);
  const [posts, setPosts] = useState<GridPost[]>([]);
  const [cursor, setCursor] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setNotFound(false);
    try {
      const data = await api.get<{
        user: ProfileUser;
        counts: Counts;
        isMe: boolean;
        isFollowing: boolean;
      }>(`/api/users/${username}`);
      setProfile(data.user);
      setCounts(data.counts);
      setIsMe(data.isMe);
      setIsFollowing(data.isFollowing);

      const postData = await api.get<{ posts: GridPost[]; nextCursor: number | null }>(
        `/api/users/${username}/posts`,
        { limit: 12 }
      );
      setPosts(postData.posts);
      setCursor(postData.nextCursor);
    } catch (e) {
      if (e instanceof ApiError && e.status === 404) setNotFound(true);
      else setError(e instanceof ApiError ? e.message : "Could not load profile");
    } finally {
      setLoading(false);
    }
  }, [username]);

  useEffect(() => {
    void load();
  }, [load]);

  const onFollowChange = (following: boolean) => {
    setIsFollowing(following);
    setCounts((c) => ({ ...c, followers: c.followers + (following ? 1 : -1) }));
  };

  const loadMore = async () => {
    if (!cursor) return;
    try {
      const data = await api.get<{ posts: GridPost[]; nextCursor: number | null }>(
        `/api/users/${username}/posts`,
        { cursor, limit: 12 }
      );
      setPosts((prev) => [...prev, ...data.posts]);
      setCursor(data.nextCursor);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Could not load more posts");
    }
  };

  if (loading) return <Spinner label="Loading profile" />;
  if (notFound || !profile) {
    return (
      <EmptyState
        title={notFound ? "Account not found" : "Something went wrong"}
        hint={notFound ? "This username doesn't exist — it may have been changed or removed." : error || undefined}
        action={
          <Link to="/explore" className="inline-block rounded-lg brand-gradient text-white text-sm font-semibold px-5 py-2.5">
            Back to Explore
          </Link>
        }
      />
    );
  }

  return (
    <div className="max-w-[935px] mx-auto px-4 py-6 sm:py-10">
      {/* header */}
      <header className="flex flex-col sm:flex-row gap-5 sm:gap-10 items-center sm:items-start">
        <Avatar username={profile.username} name={profile.displayName} src={profile.avatarUrl} size={120} className="sm:ml-6" />

        <div className="flex-1 w-full text-center sm:text-left">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3">
            <h1 className="text-xl font-semibold">{profile.username}</h1>
            {profile.verified && <VerifiedBadge />}
            {profile.role === "admin" && (
              <span className="text-[11px] font-bold uppercase tracking-wide bg-ink text-white px-2 py-0.5 rounded">Moderator</span>
            )}
            {isMe ? (
              <Link
                to="/settings"
                className="rounded-lg border border-line bg-white px-4 py-1.5 text-sm font-semibold hover:border-muted"
              >
                Edit profile
              </Link>
            ) : (
              <>
                <FollowButton username={profile.username} following={isFollowing} onChange={onFollowChange} size="sm" />
                {!isMe && me && (
                  <span className="text-xs">
                    <ReportButton target={{ type: "user", id: profile.id }} />
                  </span>
                )}
              </>
            )}
          </div>

          <div className="mt-4 flex justify-center sm:justify-start gap-8 text-[15px]">
            <Stat n={counts.posts} label="posts" />
            <Stat n={counts.followers} label="followers" />
            <Stat n={counts.following} label="following" />
          </div>

          <div className="mt-4 text-[15px]">
            <p className="font-semibold">{profile.displayName}</p>
            {profile.bio && <p className="mt-1 whitespace-pre-wrap break-words text-sub">{profile.bio}</p>}
            <p className="mt-2 text-[12px] text-muted">
              Joined {new Date(profile.createdAt).toLocaleDateString(undefined, { month: "long", year: "numeric" })}
              {!profile.verified && " · pending email verification"}
            </p>
          </div>
        </div>
      </header>

      {/* posts grid */}
      <section className="mt-8 border-t border-line pt-6">
        <h2 className="sr-only">Posts</h2>
        {posts.length === 0 ? (
          <EmptyState
            title={isMe ? "Share your first moment" : "No posts yet"}
            hint={
              isMe
                ? "Your grid is empty. Posts you share will appear here."
                : `${profile.username} hasn't posted anything yet — and remember, Simaxa has no fake accounts padding the grid.`
            }
            action={
              isMe ? (
                <Link to="/create" className="inline-block rounded-lg brand-gradient text-white text-sm font-semibold px-5 py-2.5">
                  Create post
                </Link>
              ) : undefined
            }
          />
        ) : (
          <>
            <div className="grid grid-cols-3 gap-1 sm:gap-1.5">
              {posts.map((p) => (
                <Link key={p.id} to={`/p/${p.id}`} className="relative aspect-square overflow-hidden bg-cloud rounded-lg sm:rounded-xl group">
                  <img
                    src={p.imageUrl}
                    alt={p.caption?.slice(0, 80) || "Post"}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    loading="lazy"
                  />
                  <span className="absolute inset-0 bg-ink/0 group-hover:bg-ink/40 transition-colors hidden sm:grid place-items-center text-white font-semibold text-sm opacity-0 group-hover:opacity-100">
                    View
                  </span>
                </Link>
              ))}
            </div>
            {cursor && (
              <div className="mt-5 text-center">
                <button onClick={loadMore} className="rounded-lg border border-line bg-white px-5 py-2.5 text-sm font-semibold hover:border-muted">
                  Load more
                </button>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}

function Stat({ n, label }: { n: number; label: string }) {
  return (
    <span>
      <span className="font-semibold">{n}</span> <span className="text-sub">{plural(n, label)}</span>
    </span>
  );
}

function VerifiedBadge() {
  return (
    <span title="Email verified — a real human" className="inline-flex items-center gap-1 text-[12px] font-medium text-brand">
      <svg width="15" height="15" viewBox="0 0 24 24" fill="#6366f1" aria-label="Verified">
        <path d="m12 1.8 2.5 2 3.2-.3 1.2 3 2.8 1.6-.9 3.1.9 3.1-2.8 1.6-1.2 3-3.2-.3-2.5 2-2.5-2-3.2.3-1.2-3-2.8-1.6.9-3.1-.9-3.1 2.8-1.6 1.2-3 3.2.3z" />
        <path d="m8.4 12.2 2.4 2.4 4.8-5" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      Verified
    </span>
  );
}

export default Profile;
