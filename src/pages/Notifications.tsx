import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../lib/api";
import Avatar from "../components/Avatar";
import Spinner from "../components/Spinner";
import EmptyState from "../components/EmptyState";
import { timeAgo } from "../lib/format";

type Notification = {
  id: number;
  type: "like" | "comment" | "follow";
  targetId: number | null;
  read: boolean;
  createdAt: string;
  actor: { username: string; displayName: string; avatarUrl: string | null } | null;
};

export function Notifications() {
  const [items, setItems] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [cursor, setCursor] = useState<number | null>(null);

  const load = useCallback(async (cursorId?: number) => {
    try {
      const data = await api.get<{ notifications: Notification[]; nextCursor: number | null }>(
        "/api/notifications",
        { cursor: cursorId, limit: 25 }
      );
      setItems((prev) => (cursorId ? [...prev, ...data.notifications] : data.notifications));
      setCursor(data.nextCursor);
      if (!cursorId) {
        // Reading the list clears the badge.
        api.post("/api/notifications/read").catch(() => {});
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const markAll = async () => {
    await api.post("/api/notifications/read");
    setItems((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const text = (n: Notification) => {
    const who = n.actor ? (
      <Link to={`/u/${n.actor.username}`} className="font-semibold hover:underline">
        {n.actor.username}
      </Link>
    ) : (
      <span className="font-semibold">Someone</span>
    );
    if (n.type === "like") return <>{who} liked your post.</>;
    if (n.type === "comment") return <>{who} commented on your post.</>;
    return <>{who} started following you.</>;
  };

  const href = (n: Notification) =>
    n.type === "follow" ? `/u/${n.actor?.username ?? ""}` : `/p/${n.targetId ?? ""}`;

  return (
    <div className="max-w-[600px] mx-auto px-4 py-6 sm:py-10">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-semibold">Notifications</h1>
        {items.some((n) => !n.read) && (
          <button onClick={markAll} className="text-[13px] font-semibold text-brand hover:underline">
            Mark all as read
          </button>
        )}
      </div>

      <div className="bg-white border border-line rounded-2xl overflow-hidden">
        {loading ? (
          <Spinner label="Loading notifications" />
        ) : items.length === 0 ? (
          <EmptyState
            title="Nothing yet"
            hint="When someone likes your post, comments or follows you, it will show up here."
          />
        ) : (
          <ul className="divide-y divide-line">
            {items.map((n) => (
              <li key={n.id}>
                <Link
                  to={href(n)}
                  className={`flex items-center gap-3.5 px-4 py-3.5 hover:bg-cloud transition-colors ${
                    !n.read ? "bg-brand/[0.04]" : ""
                  }`}
                >
                  <Avatar
                    username={n.actor?.username}
                    name={n.actor?.displayName}
                    src={n.actor?.avatarUrl}
                    size={40}
                  />
                  <span className="flex-1 text-sm leading-snug">
                    {text(n)}{" "}
                    <span className="text-muted">· {timeAgo(n.createdAt)}</span>
                  </span>
                  {!n.read && <span className="size-2 rounded-full brand-gradient shrink-0" aria-label="Unread" />}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>

      {cursor && (
        <div className="mt-4 text-center">
          <button
            onClick={() => void load(cursor)}
            className="rounded-lg border border-line bg-white px-5 py-2.5 text-sm font-semibold hover:border-muted"
          >
            Load more
          </button>
        </div>
      )}
    </div>
  );
}

export default Notifications;
