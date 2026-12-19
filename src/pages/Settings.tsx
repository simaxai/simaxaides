import { useRef, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api, ApiError } from "../lib/api";
import { useAuth } from "../lib/auth";
import Avatar from "../components/Avatar";
import { PASSWORD_RULES, USERNAME_RE } from "../lib/constants";

export function Settings() {
  const { user, reload, logout, setUser } = useAuth();
  const navigate = useNavigate();
  const fileRef = useRef<HTMLInputElement>(null);

  // profile form
  const [displayName, setDisplayName] = useState(user?.displayName ?? "");
  const [username, setUsername] = useState(user?.username ?? "");
  const [bio, setBio] = useState(user?.bio ?? "");
  const [profileMsg, setProfileMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [profileBusy, setProfileBusy] = useState(false);

  // password form
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [pwMsg, setPwMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pwBusy, setPwBusy] = useState(false);
  const checks = PASSWORD_RULES.map((r) => ({ ...r, ok: r.test(next) }));
  const pwOk = checks.every((c) => c.ok);

  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  if (!user) return null;

  const saveProfile = async (e: FormEvent) => {
    e.preventDefault();
    setProfileBusy(true);
    setProfileMsg(null);
    try {
      const norm = username.trim().toLowerCase();
      if (!USERNAME_RE.test(norm)) throw new ApiError(400, "Username must be 3–30 chars: a–z 0–9 . _", "INVALID_USERNAME");
      const data = await api.patch<{ user: typeof user }>("/api/users/me", {
        displayName: displayName.trim(),
        username: norm,
        bio: bio.trim() || null,
      });
      setUser(data.user);
      setProfileMsg({ ok: true, text: "Profile saved." });
      if (norm !== user.username) navigate(`/u/${norm}`, { replace: true });
    } catch (err) {
      setProfileMsg({ ok: false, text: err instanceof ApiError ? err.message : "Could not save profile" });
    } finally {
      setProfileBusy(false);
    }
  };

  const changePassword = async (e: FormEvent) => {
    e.preventDefault();
    setPwBusy(true);
    setPwMsg(null);
    try {
      await api.patch("/api/users/me/password", { currentPassword: current, newPassword: next });
      setPwMsg({ ok: true, text: "Password updated. All other sessions were signed out." });
      setCurrent("");
      setNext("");
    } catch (err) {
      setPwMsg({ ok: false, text: err instanceof ApiError ? err.message : "Could not update password" });
    } finally {
      setPwBusy(false);
    }
  };

  const uploadAvatar = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    setUploadError(null);
    try {
      const form = new FormData();
      form.append("avatar", file);
      const data = await api.upload<{ user: typeof user }>("/api/users/me/avatar", form);
      setUser(data.user);
      await reload();
    } catch (err) {
      setUploadError(err instanceof ApiError ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="max-w-[560px] mx-auto px-4 py-6 sm:py-10 space-y-6">
      <h1 className="text-xl font-semibold">Settings</h1>

      {/* Account summary */}
      <section className="bg-white border border-line rounded-2xl p-5">
        <div className="flex items-center gap-4">
          <div className="relative">
            <Avatar username={user.username} name={user.displayName} src={user.avatarUrl} size={72} />
            <button
              onClick={() => fileRef.current?.click()}
              disabled={uploading}
              className="absolute -bottom-1 -right-1 size-7 rounded-full brand-gradient text-white grid place-items-center text-xs font-bold disabled:opacity-50"
              aria-label="Change avatar"
              title="Change avatar"
            >
              {uploading ? "…" : "✎"}
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              className="hidden"
              onChange={(e) => void uploadAvatar(e.target.files?.[0])}
            />
          </div>
          <div className="min-w-0">
            <p className="font-semibold truncate">{user.displayName}</p>
            <p className="text-sm text-sub truncate">@{user.username}</p>
            <p className="text-[13px] mt-1 flex items-center gap-2">
              <span className={user.verified ? "text-success font-medium" : "text-warn font-medium"}>
                {user.verified ? "✓ Email verified" : "⏳ Email not verified"}
              </span>
              {user.role === "admin" && (
                <span className="text-[10px] font-bold uppercase bg-ink text-white px-1.5 py-0.5 rounded">Moderator</span>
              )}
            </p>
          </div>
        </div>
        {uploadError && <p className="mt-3 text-xs text-danger">{uploadError}</p>}
        {!user.verified && (
          <p className="mt-3 text-[13px] bg-warn-bg text-warn rounded-lg px-3 py-2">
            Your account can't post until the email is verified.{" "}
            <Link to="/verify" className="font-semibold underline underline-offset-2">
              Verify now
            </Link>
          </p>
        )}
      </section>

      {/* Profile */}
      <section className="bg-white border border-line rounded-2xl p-5">
        <h2 className="text-sm font-semibold mb-4">Profile</h2>
        <form onSubmit={saveProfile} className="space-y-3.5">
          <Labeled label="Display name">
            <input
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              minLength={2}
              maxLength={40}
              required
              className={inputCls}
            />
          </Labeled>
          <Labeled label="Username" hint="Changing this changes your profile link.">
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value.toLowerCase())}
              minLength={3}
              maxLength={30}
              required
              className={inputCls}
            />
          </Labeled>
          <Labeled label="Bio" hint={`${bio.length}/160`}>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              maxLength={160}
              rows={3}
              className={`${inputCls} resize-none`}
              placeholder="A sentence about the real you."
            />
          </Labeled>

          {profileMsg && <p className={`text-sm ${profileMsg.ok ? "text-success" : "text-danger"}`}>{profileMsg.text}</p>}

          <button type="submit" disabled={profileBusy} className="rounded-lg brand-gradient text-white text-sm font-semibold px-5 py-2.5 disabled:opacity-60">
            {profileBusy ? "Saving…" : "Save profile"}
          </button>
        </form>
      </section>

      {/* Password */}
      <section className="bg-white border border-line rounded-2xl p-5">
        <h2 className="text-sm font-semibold mb-1">Change password</h2>
        <p className="text-[13px] text-sub mb-4">Updating your password signs out every other session.</p>
        <form onSubmit={changePassword} className="space-y-3.5">
          <Labeled label="Current password">
            <input type="password" value={current} onChange={(e) => setCurrent(e.target.value)} autoComplete="current-password" required className={inputCls} />
          </Labeled>
          <Labeled label="New password">
            <input type="password" value={next} onChange={(e) => setNext(e.target.value)} autoComplete="new-password" required className={inputCls} />
            {next && (
              <span className="mt-1.5 flex flex-wrap gap-x-3 text-[11.5px]">
                {checks.map((c) => (
                  <span key={c.label} className={c.ok ? "text-success" : "text-muted"}>
                    {c.ok ? "✓" : "○"} {c.label}
                  </span>
                ))}
              </span>
            )}
          </Labeled>
          {pwMsg && <p className={`text-sm ${pwMsg.ok ? "text-success" : "text-danger"}`}>{pwMsg.text}</p>}
          <button type="submit" disabled={!current || !pwOk || pwBusy} className="rounded-lg bg-ink text-white text-sm font-semibold px-5 py-2.5 disabled:opacity-60">
            {pwBusy ? "Updating…" : "Update password"}
          </button>
        </form>
      </section>

      {/* Security & rules */}
      <section className="bg-white border border-line rounded-2xl p-5 text-sm text-sub space-y-2.5">
        <h2 className="text-sm font-semibold text-ink">Security &amp; policies</h2>
        <p>• Your password is stored with bcrypt (cost 12) — never in plain text.</p>
        <p>• Sessions use rotating refresh tokens stored server-side; password changes revoke them.</p>
        <p>• Rate limits and origin checks protect every write endpoint.</p>
        <Link to="/rules" className="block text-brand font-medium hover:underline">
          Read the full Rules &amp; Safety guidelines →
        </Link>
      </section>

      {/* Log out */}
      <section className="pb-4">
        <button
          onClick={async () => {
            await logout();
            navigate("/login");
          }}
          className="w-full rounded-lg border border-danger/40 text-danger text-sm font-semibold py-2.5 hover:bg-danger/5"
        >
          Log out
        </button>
      </section>
    </div>
  );
}

const inputCls =
  "w-full rounded-lg border border-line bg-cloud px-3.5 py-2.5 text-sm focus:bg-white focus:border-brand transition-colors";

function Labeled({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="flex items-baseline justify-between text-[13px] font-medium text-sub mb-1.5">
        {label}
        {hint && <span className="text-[11.5px] text-muted">{hint}</span>}
      </span>
      {children}
    </label>
  );
}

export default Settings;
