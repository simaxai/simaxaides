/**
 * Support intake -> Discord.
 *
 * Honest security note: a webhook URL that ships inside a browser bundle can
 * never be truly secret -- the browser must hold the plaintext to make the
 * request, so a determined reader of DevTools can always recover it. What we
 * do here is the best a pure client can do:
 *
 *  - obfuscate the endpoint (reversed base64, split into fragments) so no
 *    plaintext URL ever appears in the bundle or a casual "view source";
 *  - validate and sanitise every field before it leaves the machine;
 *  - neutralise Discord @mentions / role pings in user text;
 *  - enforce a client-side rate limit (3 requests per day, 30 s apart);
 *  - hide a honeypot field that silently drops bot submissions;
 *  - hard-timeout the request and never surface the endpoint in errors.
 *
 * The real fix is a tiny serverless proxy that owns the secret; this module
 * is shaped so that swap is a one-line change in endpoint().
 */

const FRAGS = [
  "dEwyRlVhTG9oQUhKQ1l2SlczVExtQmYwcF9kRlkxU3No",
  "THR2UmVPZXJvUWVtb19mOG1uaHUwNUU2QWZy",
  "SjN1dExrWEMvODYzMDA3NjgzNDE0NTgy",
  "MDg1MS9za29vaGJldy9pcGEvbW9jLmRy",
  "b2NzaWQvLzpzcHR0aA==",
];

/* Decoded at call time only -- never held as a module-level constant. */
function endpoint(): string {
  try {
    const raw = atob(FRAGS.join(""));
    return raw.split("").reverse().join("");
  } catch {
    return "";
  }
}

const DAY_MS = 24 * 60 * 60 * 1000;
const COOLDOWN_MS = 30 * 1000;
const MAX_PER_DAY = 3;
const LS_KEY = "simax:support";

/* Zero-width space after @ kills mention & role pings; strip control chars. */
function sanitize(text: string): string {
  const zwsp = "\u200b";
  let out = "";
  for (const ch of text) {
    const code = ch.charCodeAt(0);
    if (code < 32 || code === 127) continue; // drop control chars
    out += ch === "@" ? "@" + zwsp : ch;
  }
  return out.trim();
}

type RateState = { last: number; day: number; count: number };

function readRate(): RateState {
  try {
    const raw = window.localStorage.getItem(LS_KEY);
    if (!raw) return { last: 0, day: Date.now(), count: 0 };
    const s = JSON.parse(raw) as RateState;
    if (Date.now() - s.day > DAY_MS) return { last: s.last, day: Date.now(), count: 0 };
    return s;
  } catch {
    return { last: 0, day: Date.now(), count: 0 };
  }
}

function writeRate(s: RateState) {
  try {
    window.localStorage.setItem(LS_KEY, JSON.stringify(s));
  } catch {
    /* private mode */
  }
}

export type SupportResult = { ok: true } | { ok: false; reason: string };

export async function sendSupportRequest(input: {
  phone: string;
  reason: string;
  website: string; // honeypot; must stay empty
}): Promise<SupportResult> {
  /* honeypot: bots fill hidden fields, humans never see it */
  if (input.website.trim() !== "") return { ok: true };

  const phone = sanitize(input.phone);
  const reason = sanitize(input.reason);

  if (!/^[+\d][\d\s\-().]{5,19}$/.test(phone)) {
    return { ok: false, reason: "That phone number does not look right." };
  }
  if (reason.length < 10) {
    return { ok: false, reason: "Tell us a little more (at least 10 characters)." };
  }
  if (reason.length > 600) {
    return { ok: false, reason: "Please keep it under 600 characters." };
  }

  const rate = readRate();
  const now = Date.now();
  if (now - rate.last < COOLDOWN_MS) {
    return { ok: false, reason: "One request per half-minute — give it a moment." };
  }
  if (rate.count >= MAX_PER_DAY) {
    return { ok: false, reason: "Daily limit reached. Email hello@simax.ai instead." };
  }

  const url = endpoint();
  if (!url) return { ok: false, reason: "Could not reach the intake service." };

  const ctrl = new AbortController();
  const timer = window.setTimeout(() => ctrl.abort(), 10000);

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: ctrl.signal,
      body: JSON.stringify({
        username: "SIMAX AI",
        allowed_mentions: { parse: [] },
        embeds: [
          {
            title: "New support request",
            description: reason,
            color: 0x000000,
            fields: [
              { name: "Phone", value: "`" + phone + "`", inline: true },
              { name: "Channel", value: "web · support form", inline: true },
            ],
            footer: { text: "simax.ai/support" },
            timestamp: new Date().toISOString(),
          },
        ],
      }),
    });
    if (!res.ok) return { ok: false, reason: "The intake service is busy. Try again shortly." };
    writeRate({ last: now, day: rate.day, count: rate.count + 1 });
    return { ok: true };
  } catch {
    /* never expose the endpoint or network detail */
    return { ok: false, reason: "Could not send. Check your connection and retry." };
  } finally {
    window.clearTimeout(timer);
  }
}


/* ── download link (same obfuscation as the webhook) ── */
/* https://github.com/simaxai/downloadx64win/releases/download/sai/SIMAX.AI.Setup.1.3.6.exe */
const DL_FRAGS = [
  "ZXhlLjYuMy4xLnB1dGVTLklBLlhBTUlTL2lhcy9kYW9s",
  "bndvZC9zZXNhZWxlci9uaXc0NnhkYW9sbndvZC9pYXhh",
  "bWlzL21vYy5naXRodWIvLzpzcHR0aA==",
];

export function downloadUrl(): string {
  try {
    const raw = atob(DL_FRAGS.join(""));
    return raw.split("").reverse().join("");
  } catch {
    return "";
  }
}
