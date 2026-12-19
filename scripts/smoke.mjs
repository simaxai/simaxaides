/**
 * Simaxa end-to-end API smoke test.
 *
 * Exercises the full human lifecycle: registration, email verification,
 * posting, following, likes, comments, notifications, search and reporting.
 *
 *   node scripts/smoke.mjs            (server must be running)
 *   BASE_URL=https://api.example.com node scripts/smoke.mjs
 */
const BASE = process.env.BASE_URL || "http://localhost:3001";
const stamp = Date.now().toString(36);
let failures = 0;

// 1×1 px PNG — just enough to satisfy the image upload contract.
const PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
  "base64"
);

function check(name, cond, extra = "") {
  if (cond) console.log(`  ✓ ${name}`);
  else {
    failures++;
    console.error(`  ✗ ${name} ${extra}`);
  }
}

async function call(method, path, { token, body, form, cookie } = {}) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (cookie) headers.Cookie = cookie;
  let payload;
  if (form) payload = form;
  else if (body !== undefined) {
    headers["Content-Type"] = "application/json";
    payload = JSON.stringify(body);
  }
  const res = await fetch(`${BASE}${path}`, { method, headers, body: payload });
  let data = null;
  try {
    data = await res.json();
  } catch {
    /* empty */
  }
  return { status: res.status, data, headers: res.headers };
}

async function main() {
  console.log(`\nSimaxa smoke test → ${BASE}\n`);

  // ── health ──────────────────────────────────────────────────────────────
  {
    const { status, data } = await call("GET", "/api/health");
    check("health endpoint", status === 200 && data?.ok === true);
  }

  // ── registration (strict rules) ─────────────────────────────────────────
  const alice = { email: `alice.${stamp}@example.com`, username: `alice.${stamp}`, displayName: "Alice Real", password: "hunter2pass" };
  const bob = { email: `bob.${stamp}@example.com`, username: `bob.${stamp}`, displayName: "Bob Human", password: "hunter2pass" };

  let aliceToken, bobToken, bobUser, bobCode;
  {
    const weak = await call("POST", "/api/auth/register", { body: { ...alice, password: "short" } });
    check("weak password rejected", weak.status === 400);

    const reserved = await call("POST", "/api/auth/register", { body: { ...alice, username: "admin" } });
    check("reserved username rejected", reserved.status === 400);

    const dupe = await call("POST", "/api/auth/register", { body: alice });
    check("first registration succeeds", dupe.status === 201, JSON.stringify(dupe.data));
    aliceToken = dupe.data.accessToken;
    check("dev verification code returned (no SMTP)", typeof dupe.data.devCode === "string" && dupe.data.devCode.length === 6);

    const wrong = await call("POST", "/api/auth/verify-email", { token: aliceToken, body: { code: "000000" } });
    check("wrong code rejected", wrong.status === 400);

    const ok = await call("POST", "/api/auth/verify-email", { token: aliceToken, body: { code: dupe.data.devCode } });
    check("email verification succeeds", ok.status === 200 && ok.data.user.verified === true, JSON.stringify(ok.data));
  }

  // ── unverified users cannot create content ──────────────────────────────
  {
    const reg = await call("POST", "/api/auth/register", { body: bob });
    bobToken = reg.data.accessToken;
    bobUser = reg.data.user;
    bobCode = reg.data.devCode;

    const form = new FormData();
    form.append("image", new Blob([PNG], { type: "image/png" }), "pixel.png");
    form.append("caption", "should be blocked");
    const blocked = await call("POST", "/api/posts", { token: bobToken, form });
    check("unverified user cannot post", blocked.status === 403 && blocked.data?.code === "EMAIL_NOT_VERIFIED");
  }

  // ── bob verifies and posts ──────────────────────────────────────────────
  {
    const cooldown = await call("POST", "/api/auth/resend-code", { token: bobToken });
    check("resend cooldown enforced (60s)", cooldown.status === 429, `got ${cooldown.status}`);

    const ok = await call("POST", "/api/auth/verify-email", { token: bobToken, body: { code: bobCode } });
    check("bob verified", ok.status === 200 && ok.data.user.verified === true);

    const form = new FormData();
    form.append("image", new Blob([PNG], { type: "image/png" }), "pixel.png");
    form.append("caption", "First real moment on Simaxa #hello");
    const post = await call("POST", "/api/posts", { token: bobToken, form });
    check("verified user can post", post.status === 201 && post.data.post?.id > 0, JSON.stringify(post.data));
    globalThis.postId = post.data.post.id;
  }

  // ── alice follows, likes, comments ──────────────────────────────────────
  {
    const follow = await call("POST", `/api/users/${bob.username}/follow`, { token: aliceToken });
    check("follow works", follow.status === 200 && follow.data.following === true);

    const feed = await call("GET", "/api/posts/feed", { token: aliceToken });
    check("feed shows followed user's post", feed.status === 200 && feed.data.posts.some((p) => p.id === globalThis.postId));

    const like = await call("POST", `/api/posts/${globalThis.postId}/like`, { token: aliceToken });
    check("like works", like.status === 200 && like.data.liked === true && like.data.likeCount === 1);

    const comment = await call("POST", `/api/posts/${globalThis.postId}/comments`, {
      token: aliceToken,
      body: { body: "Welcome to the feed!" },
    });
    check("comment works", comment.status === 201);

    const explore = await call("GET", "/api/posts/explore", { token: aliceToken });
    check("explore lists the post", explore.status === 200 && explore.data.posts.length >= 1);

    const search = await call("GET", `/api/users/search?q=${bob.username.slice(0, 6)}`, { token: aliceToken });
    check("user search finds bob", search.status === 200 && search.data.users.some((u) => u.username === bob.username));

    const profile = await call("GET", `/api/users/${bob.username}`, { token: aliceToken });
    check(
      "profile counts are correct",
      profile.status === 200 && profile.data.counts.followers === 1 && profile.data.counts.posts === 1,
      JSON.stringify(profile.data.counts)
    );

    const dup = await call("POST", `/api/users/${bob.username}/follow`, { token: aliceToken });
    check("duplicate follow is idempotent", dup.status === 200);
  }

  // ── bob sees notifications ──────────────────────────────────────────────
  {
    const notif = await call("GET", "/api/notifications", { token: bobToken });
    const types = notif.data.notifications.map((n) => n.type);
    check("notifications: follow", types.includes("follow"));
    check("notifications: like", types.includes("like"));
    check("notifications: comment", types.includes("comment"));
    check("unread count > 0", notif.data.unreadCount >= 3);

    const read = await call("POST", "/api/notifications/read", { token: bobToken, body: {} });
    check("mark read works", read.status === 200);
  }

  // ── reporting & moderation ──────────────────────────────────────────────
  {
    const report = await call("POST", "/api/reports", {
      token: aliceToken,
      body: { targetType: "post", targetId: globalThis.postId, reason: "spam" },
    });
    check("report submits", report.status === 201);

    const notMod = await call("GET", "/api/reports/moderation", { token: aliceToken });
    check("moderation queue is admin-only", notMod.status === 403);
  }

  // ── session security ────────────────────────────────────────────────────
  {
    const login = await call("POST", "/api/auth/login", { body: { identifier: alice.email, password: alice.password } });
    check("login with email", login.status === 200);
    const setCookie = login.headers.get("set-cookie") || "";
    const rtCookie = setCookie.split(";")[0];
    check("login sets httpOnly refresh cookie", setCookie.includes("HttpOnly") && setCookie.includes("simaxa_rt="));

    const badLogin = await call("POST", "/api/auth/login", { body: { identifier: alice.email, password: "wrongpass1" } });
    check("wrong password rejected", badLogin.status === 401);

    const noAuth = await call("GET", "/api/posts/feed");
    check("feed requires auth", noAuth.status === 401);

    const refresh = await call("POST", "/api/auth/refresh", { cookie: rtCookie });
    const rotated = refresh.headers.get("set-cookie") || "";
    check(
      "refresh rotates token",
      refresh.status === 200 && rotated.includes("simaxa_rt=") && rotated.split(";")[0] !== rtCookie
    );

    const stale = await call("POST", "/api/auth/refresh", { cookie: rtCookie });
    check("replayed old cookie rejected", stale.status === 401);

    const logout = await call("POST", "/api/auth/logout", { cookie: rotated.split(";")[0] });
    check("logout clears session", logout.status === 200);
  }

  // ── static SPA + uploads ────────────────────────────────────────────────
  {
    const spa = await fetch(`${BASE}/`);
    const html = await spa.text();
    check("SPA is served", spa.status === 200 && html.includes("Simaxa"));
  }

  console.log(
    failures === 0
      ? "\n✅  All smoke tests passed.\n"
      : `\n❌  ${failures} smoke test(s) failed.\n`
  );
  process.exit(failures === 0 ? 0 : 1);
}

main().catch((err) => {
  console.error("Smoke test crashed:", err);
  process.exit(1);
});
