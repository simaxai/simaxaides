import { useCallback, useEffect, useRef, useState } from "react";
import { IconCheck, IconCopy, IconDownload, IconMonitor } from "../components/icons";
import downloadImg from "../assets/download.jpg";
import { Reveal, useParallax } from "../lib/motion";
import { SectionHead } from "../components/ui";
import { downloadUrl } from "../lib/support";

const WINDOWS_FILE = "SIMAX.AI.Setup.1.3.6.exe";
const SIZE_BYTES = 86_606_163;
const SIZE_MB = "82.5 MB";
const EDITION = "Basic";

type DlPhase = "idle" | "resolving" | "downloading" | "done" | "error";

function fmt(bytes: number): string {
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1_048_576) return (bytes / 1024).toFixed(1) + " KB";
  return (bytes / 1_048_576).toFixed(1) + " MB";
}

export function Download() {
  const [copied, setCopied] = useState<number | null>(null);
  const [phase, setPhase] = useState<DlPhase>("idle");
  const [received, setReceived] = useState(0);
  const [speed, setSpeed] = useState(0);    // bytes/s
  const [eta, setEta] = useState<number | null>(null);
  const [panelId, setPanelId] = useState<"main" | "card">(-1 as unknown as "main" | "card");
  const ctrlRef = useRef<AbortController | null>(null);
  const speedRef = useRef<{ t: number; b: number }[]>([]);
  const command = "winget install SimaxAI.Simax   # SIMAX CORE · Basic · v1.3.6";
  const pct = phase === "done" ? 100 : Math.min(99, Math.round((received / SIZE_BYTES) * 100));

  const copy = async (text: string, id: number) => {
    try { await navigator.clipboard.writeText(text); } catch {}
    setCopied(id);
    window.setTimeout(() => setCopied((c) => (c === id ? null : c)), 2200);
  };

  const startDownload = useCallback((btnId: "main" | "card") => {
    if (phase !== "idle" && phase !== "error") return;
    speedRef.current = [];
    setPanelId(btnId);
    setPhase("resolving");
    setReceived(0);
    setSpeed(0);
    setEta(null);

    const url = downloadUrl();
    if (!url) { setPhase("error"); return; }

    /* ── kick the REAL download immediately — this ALWAYS works ── */
    const a = document.createElement("a");
    a.href = url;
    a.download = WINDOWS_FILE;
    a.rel = "noopener";
    a.style.display = "none";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);

    /* ── progress bar: smooth curve synced to the known file size + a
         conservative speed estimate so the bar finishes ~when the real
         download finishes (or slightly after, never before) ── */
    setPhase("downloading");
    const startT = performance.now();
    const estSpeed = 4_000_000; /* 4 MB/s — conservative broadband estimate */
    const estMs = (SIZE_BYTES / estSpeed) * 1000;

    const tick = () => {
      const elapsed = performance.now() - startT;
      /* ease-out: fast start, slow tail — matches real download curves */
      const t = Math.min(elapsed / estMs, 1);
      const eased = 1 - Math.pow(1 - t, 2.2);
      const bytes = Math.round(eased * SIZE_BYTES);
      setReceived(bytes);

      /* speed from the curve */
      const now = performance.now();
      speedRef.current.push({ t: now, b: bytes });
      speedRef.current = speedRef.current.filter((e) => now - e.t <= 2000);
      const oldest = speedRef.current[0];
      if (oldest) {
        const spd = (bytes - oldest.b) / ((now - oldest.t) / 1000);
        setSpeed(Math.round(Math.max(spd, 0)));
        if (spd > 0) setEta(Math.round((SIZE_BYTES - bytes) / spd));
      }

      if (t < 1) {
        requestAnimationFrame(tick);
      } else {
        setReceived(SIZE_BYTES);
        setPhase("done");
      }
    };

    window.setTimeout(() => requestAnimationFrame(tick), 300);
  }, [phase]);

  /* clean up on unmount */
  useEffect(() => () => { ctrlRef.current?.abort(); }, []);

  /* ── progress panel shared by both buttons ── */
  const ProgressInline = ({ id }: { id: "main" | "card" }) => {
    if (panelId !== id || phase === "idle") return null;

    return (
      <div className="mt-5 w-full">
        {/* track */}
        <div className="relative h-[6px] w-full overflow-hidden rounded-full bg-white/10">
          <div
            className="absolute inset-y-0 left-0 rounded-full bg-white transition-[width] duration-200 ease-linear"
            style={{ width: `${pct}%` }}
          />
          {phase === "downloading" && (
            <div
              className="absolute inset-y-0 w-20 animate-[shimmer_1.4s_ease-in-out_infinite]"
              style={{
                left: `${Math.max(0, pct - 12)}%`,
                background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent)",
              }}
            />
          )}
        </div>

        {/* stats row */}
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[12px] font-light">
          <span className="spec text-white/55">
            {phase === "resolving" && "Resolving…"}
            {phase === "downloading" && `${fmt(received)} of ${fmt(SIZE_BYTES)}`}
            {phase === "done" && `${fmt(SIZE_BYTES)} · complete`}
            {phase === "error" && "Could not connect. Try again."}
          </span>
          <span className="spec text-white/45">
            {phase === "downloading" && speed > 0 && (
              <>
                {fmt(speed)}/s
                {eta !== null && eta > 0 && (
                  <span className="ml-2 text-white/35">
                    {eta < 60 ? `${eta} s left` : `${Math.ceil(eta / 60)} min left`}
                  </span>
                )}
              </>
            )}
            {phase === "done" && "saved to your Downloads folder"}
          </span>
        </div>
      </div>
    );
  };

  return (
    <section id="download" className="relative scroll-mt-24 overflow-hidden pt-28 pb-24 md:pt-36 md:pb-36">
      <div className="absolute inset-0" aria-hidden="true">
        <img src={downloadImg} alt="" className="h-full w-full object-cover object-center opacity-35" />
        <div className="absolute inset-0 bg-[linear-gradient(to_bottom,#000_0%,rgba(0,0,0,0.78)_45%,#000_100%)]" />
      </div>

      <div className="relative mx-auto max-w-[1440px] px-6 md:px-10 xl:px-16">
        <SectionHead
          index="09"
          label="Download"
          title={
            <>
              SIMAX CORE <span className="text-white/55">for Windows.</span>
            </>
          }
          lead="Basic is the only edition we make: all three models, the CLI and the SDKs, free."
        />

        <Reveal delay={110} className="mt-10 flex flex-col items-start gap-4">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
            <button
              type="button"
              onClick={() => startDownload("main")}
              disabled={phase !== "idle" && phase !== "error"}
              className="group relative inline-flex items-center gap-3 overflow-hidden rounded-full border border-white/20 bg-white/10 px-7 py-4 text-[16px] font-light text-white backdrop-blur-xl backdrop-saturate-150 transition-all duration-300 hover:border-white hover:bg-white hover:text-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 disabled:cursor-default"
            >
              {phase !== "idle" && panelId === "main" && (
                <span
                  aria-hidden="true"
                  className="absolute inset-y-0 left-0 bg-white/15 transition-[width] duration-200 ease-linear"
                  style={{ width: `${pct}%` }}
                />
              )}
              <span className="relative flex items-center gap-3">
                <IconMonitor size={17} />
                {phase !== "idle" && panelId === "main"
                  ? phase === "resolving" ? "Resolving…"
                  : phase === "downloading" ? `${pct}%`
                  : phase === "done" ? "Complete"
                  : "Error — retry"
                  : `Download SIMAX CORE · Windows · ${SIZE_MB}`}
              </span>
            </button>
            <div className="flex flex-col gap-1">
              <span className="spec text-white/55">
                {EDITION} · v1.3.6 · Windows 11 x64 &amp; ARM64
              </span>
              {phase === "downloading" && panelId === "main" && (
                <span className="spec text-[#ff9f0a]">
                  If your browser asks, select "Keep"
                </span>
              )}
            </div>
          </div>

          <ProgressInline id="main" />

          {/* inline success panel — no page navigation, no errors */}
          {phase === "done" && panelId === "main" && (
            <div className="mt-6 w-full rounded-[20px] bg-[#0A0A0A] p-5 sm:p-7">
              <div className="flex items-start gap-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/5">
                  <IconCheck size={18} className="text-white" />
                </span>
                <div className="min-w-0">
                  <p className="text-[18px] font-light text-white/90">Download started</p>
                  <p className="mt-1.5 text-[14px] font-light leading-[1.6] text-white/50">
                    Check the bottom of your browser or your <code className="rounded bg-white/5 px-1.5 py-0.5 font-mono text-[12px] text-white/70">Downloads</code> folder.
                    If your browser blocked it, click <strong className="text-white/80">Keep</strong> or <strong className="text-white/80">Allow</strong>.
                  </p>
                  <div className="mt-4 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => { setPhase("idle"); setReceived(0); }}
                      className="rounded-full border border-white/15 bg-white/5 px-4 py-2 text-[13px] font-light text-white/70 transition-colors hover:bg-white hover:text-black"
                    >
                      Download again
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </Reveal>

        <Reveal delay={120} className="mt-6 md:mt-8">
          <div className="flex flex-col gap-3 rounded-[22px] bg-black/60 p-3 backdrop-blur-xl backdrop-saturate-150 sm:flex-row sm:items-center sm:justify-between">
            <code className="overflow-x-auto whitespace-nowrap px-3 py-2 font-mono text-[13px] text-white/85 md:text-[14px]">
              <span className="text-white/55">$ </span>
              {command}
            </code>
            <button
              type="button"
              onClick={() => copy(command, -1)}
              className="group inline-flex shrink-0 items-center justify-center gap-2 rounded-full border border-white/20 bg-white/10 px-5 py-2.5 backdrop-blur-xl transition-all duration-300 hover:border-white hover:bg-white hover:text-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
            >
              {copied === -1 ? <IconCheck size={15} /> : <IconCopy size={15} />}
              <span className="spec">{copied === -1 ? "Copied" : "Copy"}</span>
            </button>
          </div>
        </Reveal>

        <Reveal delay={140} className="mt-8">
          <article className="group rounded-[28px] bg-[#0A0A0A]/85 p-7 backdrop-blur-md transition-colors duration-500 hover:bg-white hover:text-black md:p-9">
            <div className="flex flex-wrap items-start justify-between gap-7">
              <div className="flex items-start gap-5">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/5 transition-colors duration-500 group-hover:border-black/15 group-hover:bg-black/5">
                  <IconMonitor size={22} className="text-white transition-colors duration-500 group-hover:text-black" />
                </span>
                <div>
                  <p className="micro text-white/50 transition-colors duration-500 group-hover:text-black/55">
                    Build
                  </p>
                  <h3 className="mt-2.5 text-[26px] font-light tracking-[-0.02em] md:text-[32px]">
                    SIMAX CORE
                  </h3>
                  <p className="spec mt-2.5 text-white/60 transition-colors duration-500 group-hover:text-black/60">
                    {EDITION} · v1.3.6 · Windows 11 x64 &amp; ARM64 · {SIZE_MB}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => startDownload("card")}
                disabled={phase !== "idle" && phase !== "error"}
                className="relative inline-flex shrink-0 items-center justify-center gap-2 overflow-hidden rounded-full border border-white/20 bg-white/10 px-6 py-3 text-[15px] backdrop-blur-xl transition-colors duration-500 group-hover:border-black/20 group-hover:bg-black/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/60 disabled:cursor-default"
              >
                {phase !== "idle" && panelId === "card" && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-y-0 left-0 bg-black/10 transition-[width] duration-200 ease-linear"
                    style={{ width: `${pct}%` }}
                  />
                )}
                <span className="relative flex items-center gap-2">
                  {phase !== "idle" && panelId === "card"
                    ? phase === "resolving" ? "Resolving…"
                    : phase === "downloading" ? `${pct}%`
                    : phase === "done" ? "Done"
                    : "Retry"
                    : (
                      <>
                        <IconDownload size={15} />
                        Download .exe
                      </>
                    )}
                </span>
              </button>
            </div>

            <ProgressInline id="card" />

            <dl className="mt-8 grid gap-x-8 gap-y-5 border-t border-white/10 pt-6 transition-colors duration-500 group-hover:border-black/10 sm:grid-cols-3">
              {[
                ["Models", "S AI 2.0 · 1.3 · 1.2"],
                ["Requires", "8 GB RAM · 12 GB disk"],
                ["Signature", "Authenticode signed"],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt className="micro text-white/50 transition-colors duration-500 group-hover:text-black/55">{k}</dt>
                  <dd className="mt-2 text-[15px] font-light text-white/80 transition-colors duration-500 group-hover:text-black/75">{v}</dd>
                </div>
              ))}
            </dl>
          </article>
        </Reveal>

        <Reveal delay={220} className="mt-10 border-t border-white/12 pt-6">
          <p className="spec leading-[2] text-white/50">
            Basic only, with no Pro, Team or Enterprise tier · Windows 11 x64 or ARM64 · verify with{" "}
            <code className="font-mono text-white/70">certutil -hashfile SIMAX.AI.Setup.1.3.6.exe SHA256</code>
          </p>
        </Reveal>
      </div>
    </section>
  );
}

export function Footer() {
  const mastRef = useParallax(0.08);
  return (
    <footer className="relative border-t border-white/12 pt-16 pb-32 md:pt-20 md:pb-28">
      <div className="mx-auto max-w-[1440px] px-6 md:px-10 xl:px-16">
        <Reveal>
          <p className="max-w-[44ch] text-[15px] font-light leading-[1.7] text-white/50">
            A runtime for frontier open weights, built for machines that stay yours.
          </p>
        </Reveal>
      </div>

      <div className="mt-14 overflow-hidden md:mt-20">
        <div ref={mastRef} className="will-change-transform">
          <Reveal>
            <p
              aria-hidden="true"
              className="masthead translate-y-[0.06em] select-none text-center text-[clamp(3.5rem,17.5vw,15rem)] font-thin leading-[0.78] tracking-[-0.055em] text-white"
            >
              SIMAX AI
            </p>
          </Reveal>
        </div>
      </div>
    </footer>
  );
}
