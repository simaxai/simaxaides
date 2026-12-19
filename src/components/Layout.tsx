import { useEffect, useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../lib/auth";
import { api } from "../lib/api";
import Logo from "./Logo";
import Avatar from "./Avatar";
import VerifyNudge from "./VerifyNudge";

const nav = [
  { to: "/", label: "Home", icon: HomeIcon, end: true },
  { to: "/search", label: "Search", icon: SearchIcon },
  { to: "/explore", label: "Explore", icon: CompassIcon },
  { to: "/create", label: "Create", icon: PlusIcon },
  { to: "/notifications", label: "Notifications", icon: BellIcon, badge: true },
];

export function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    if (!user) return;
    api
      .get<{ unreadCount: number }>("/api/notifications", { limit: 1 })
      .then((d) => setUnread(d.unreadCount))
      .catch(() => {});
  }, [user]);

  if (!user) return null;

  const onLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-cloud text-ink">
      <VerifyNudge />

      {/* ── Desktop sidebar ─────────────────────────────────────────── */}
      <aside className="hidden md:flex fixed inset-y-0 left-0 w-[232px] flex-col border-r border-line bg-white z-30">
        <div className="px-5 pt-6 pb-5">
          <NavLink to="/" aria-label="Simaxa home">
            <Logo />
          </NavLink>
        </div>

        <nav className="flex-1 px-3 space-y-1" aria-label="Main">
          {nav.map(({ to, label, icon: Icon, end, badge }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-3.5 rounded-xl px-3 py-2.5 text-[15px] transition-colors ${
                  isActive ? "font-semibold text-ink bg-cloud" : "text-sub hover:bg-cloud"
                }`
              }
            >
              <span className="relative">
                <Icon />
                {badge && unread > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 min-w-4 h-4 px-1 rounded-full brand-gradient text-white text-[10px] font-bold grid place-items-center">
                    {unread > 9 ? "9+" : unread}
                  </span>
                )}
              </span>
              {label}
            </NavLink>
          ))}

          <NavLink
            to={`/u/${user.username}`}
            className={({ isActive }) =>
              `flex items-center gap-3.5 rounded-xl px-3 py-2.5 text-[15px] transition-colors ${
                isActive ? "font-semibold text-ink bg-cloud" : "text-sub hover:bg-cloud"
              }`
            }
          >
            <Avatar username={user.username} name={user.displayName} src={user.avatarUrl} size={24} />
            Profile
          </NavLink>
          <NavLink
            to="/rules"
            className={({ isActive }) =>
              `flex items-center gap-3.5 rounded-xl px-3 py-2.5 text-[15px] transition-colors ${
                isActive ? "font-semibold text-ink bg-cloud" : "text-sub hover:bg-cloud"
              }`
            }
          >
            <ShieldIcon />
            Rules & Safety
          </NavLink>
        </nav>

        <div className="p-3 border-t border-line space-y-1">
          <NavLink
            to="/settings"
            className={({ isActive }) =>
              `flex items-center gap-3.5 rounded-xl px-3 py-2.5 text-[15px] ${
                isActive ? "font-semibold text-ink bg-cloud" : "text-sub hover:bg-cloud"
              }`
            }
          >
            <SettingsIcon />
            Settings
          </NavLink>
          <button
            onClick={onLogout}
            className="w-full flex items-center gap-3.5 rounded-xl px-3 py-2.5 text-[15px] text-sub hover:bg-cloud transition-colors"
          >
            <LogoutIcon />
            Log out
          </button>
        </div>
      </aside>

      {/* ── Mobile top bar ──────────────────────────────────────────── */}
      <header className="md:hidden sticky top-0 z-30 bg-white border-b border-line px-4 h-14 flex items-center justify-between">
        <NavLink to="/" aria-label="Simaxa home">
          <Logo size={26} />
        </NavLink>
        <NavLink to={`/u/${user.username}`} aria-label="Your profile">
          <Avatar username={user.username} name={user.displayName} src={user.avatarUrl} size={30} />
        </NavLink>
      </header>

      {/* ── Content ─────────────────────────────────────────────────── */}
      <main className="md:ml-[232px] pb-20 md:pb-0 min-h-screen">
        <Outlet />
      </main>

      {/* ── Mobile bottom tabs ──────────────────────────────────────── */}
      <nav
        className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-line grid grid-cols-6 h-14"
        aria-label="Main"
      >
        {nav.map(({ to, label, icon: Icon, end, badge }) => (
          <NavLink key={to} to={to} end={end} aria-label={label} className="relative grid place-items-center">
            {({ isActive }) => (
              <>
                <span className={isActive ? "text-ink" : "text-sub"}>
                  <Icon />
                </span>
                {badge && unread > 0 && (
                  <span className="absolute top-2 right-[calc(50%-16px)] min-w-4 h-4 px-1 rounded-full brand-gradient text-white text-[10px] font-bold grid place-items-center">
                    {unread > 9 ? "9+" : unread}
                  </span>
                )}
              </>
            )}
          </NavLink>
        ))}
        <NavLink to={`/u/${user.username}`} aria-label="Profile" className="grid place-items-center">
          {({ isActive }) => (
            <span className={`rounded-full ring-2 ${isActive ? "ring-ink" : "ring-transparent"}`}>
              <Avatar username={user.username} name={user.displayName} src={user.avatarUrl} size={26} />
            </span>
          )}
        </NavLink>
      </nav>
    </div>
  );
}

/* ── Icons (24px monoline, 1.9 stroke) ─────────────────────────────────── */
const s = { width: 24, height: 24, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.9, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

function HomeIcon() {
  return (
    <svg {...s}>
      <path d="M3.5 10.5 12 3.5l8.5 7" />
      <path d="M5.5 9.5V20h13V9.5" />
      <path d="M9.5 20v-5.5h5V20" />
    </svg>
  );
}
function SearchIcon() {
  return (
    <svg {...s}>
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 4.5 4.5" />
    </svg>
  );
}
function CompassIcon() {
  return (
    <svg {...s}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="m15.5 8.5-2 5-5 2 2-5z" />
    </svg>
  );
}
function PlusIcon() {
  return (
    <svg {...s}>
      <rect x="3.5" y="3.5" width="17" height="17" rx="4.5" />
      <path d="M12 8.5v7M8.5 12h7" />
    </svg>
  );
}
function BellIcon() {
  return (
    <svg {...s}>
      <path d="M6 9.5a6 6 0 0 1 12 0c0 4 1.5 5.5 1.5 5.5h-15S6 13.5 6 9.5Z" />
      <path d="M10 18.5a2 2 0 0 0 4 0" />
    </svg>
  );
}
function ShieldIcon() {
  return (
    <svg {...s}>
      <path d="M12 3.5 5 6v5.5c0 4.4 3 7.4 7 9 4-1.6 7-4.6 7-9V6l-7-2.5Z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}
function SettingsIcon() {
  return (
    <svg {...s}>
      <circle cx="12" cy="12" r="3" />
      <path d="M19 12a7 7 0 0 0-.14-1.4l2-1.55-2-3.46-2.35.95A7 7 0 0 0 14.2 5.2L13.8 2.6h-4L9.4 5.2a7 7 0 0 0-2.3 1.34l-2.36-.95-2 3.46 2 1.55A7 7 0 0 0 4.6 12c0 .48.05.94.14 1.4l-2 1.55 2 3.46 2.35-.95a7 7 0 0 0 2.31 1.34l.4 2.6h4l.4-2.6a7 7 0 0 0 2.31-1.34l2.35.95 2-3.46-2-1.55c.09-.46.14-.92.14-1.4Z" />
    </svg>
  );
}
function LogoutIcon() {
  return (
    <svg {...s}>
      <path d="M14.5 4.5H6.5A1.5 1.5 0 0 0 5 6v12a1.5 1.5 0 0 0 1.5 1.5h8" />
      <path d="M10.5 12H21m-3-3 3 3-3 3" />
    </svg>
  );
}

export default Layout;
