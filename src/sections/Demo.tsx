import { useEffect, useRef, useState, type CSSProperties } from "react";
import { IconPlay, IconRotate } from "../components/icons";
import { Reveal, useInView } from "../lib/motion";
import { SectionHead } from "../components/ui";

const DEFAULT_PROMPT = "Explain what just happened on this machine";

const DEFAULT_ANSWER = `Local inference complete. Nothing left this machine.

• Weights were memory-mapped from the sealed vault, not downloaded.
• First token in 0.91 s, decode holding 41 tok/s while on battery.
• Tools, retrieval and reranking all ran in-process.

Ask again with a different prompt; the runtime stays warm.`;

const ANSWERS: { test: RegExp; body: string }[] = [
  {
    test: /contract|summar|clause|agreement|brief/i,
    body: `Read 14 pages. The short version:

• Term is 24 months and auto-renews unless cancelled 30 days out.
• Liability is capped at fees paid in the previous 12 months.
• Data stays in the EU; sub-processors are listed in Annex 2.
• Ending early needs 60 days' written notice.

Clause 7.3 is the one to read twice: it passes improvements to
the licensee rather than the author. Flag it before you sign.`,
  },
  {
    test: /stack|trace|error|exception|crash|bug|debug|fail/i,
    body: `The fault is in your code, not in the runtime.

  File "session/flush.py", line 214, in flush
    self.queue.put(batch, timeout=0.02)
  queue.Full

The queue fills because flush() runs on two threads and neither
drains it. Give it a single consumer, or drop the timeout and let
the caller block.

Apply that and run it again; I will re-check the trace.`,
  },
  {
    test: /release|changelog|notes|version|ship|update/i,
    body: `v1.3.6 · 11 February 2026

Fixed
  KV cache no longer leaks when switching models mid-session.
  simax pull --resume continues after an interrupted download.

Changed
  Cold start is 38% faster than 2.3.
  Windows on ARM is out of preview.

Nothing here changes the on-disk format.`,
  },
  {
    test: /privacy|data|telemetry|track|upload|cloud|safe|secur/i,
    body: `Nothing was sent anywhere.

This session ran in process memory on your machine. There is no
ingestion endpoint in the binary, no analytics SDK and no account
attached to it. Egress for the whole run reads 0 B.

Cloud sync is off, so no copy of this exists on our side either.`,
  },
];

function answerFor(text: string): string {
  return ANSWERS.find((a) => a.test.test(text))?.body ?? DEFAULT_ANSWER;
}

const LOG = [
  "vault unlocked · keys held in enclave",
  "weights mmap'd · 4.6 GB · Q4_K_M",
  "kv cache pinned · 128 K",
  "prefill · 512 tok · 0.21 s",
  "decode · 41.2 tok/s · batch 1",
  "tools · 2 local calls · 0 network",
  "egress · 0 B",
];

const PRESETS = [
  "Summarise this contract",
  "Explain this stack trace",
  "Draft release notes",
];

type Phase = "idle" | "logging" | "streaming" | "done";

const reduced = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function Demo() {
  const { ref: panelRef, inView } = useInView<HTMLDivElement>();
  const [phase, setPhase] = useState<Phase>("idle");
  const [logCount, setLogCount] = useState(0);
  const [charCount, setCharCount] = useState(0);
  const [prompt, setPrompt] = useState(DEFAULT_PROMPT);
  const [activePrompt, setActivePrompt] = useState(DEFAULT_PROMPT);
  const [answer, setAnswer] = useState(DEFAULT_ANSWER);
  const [liveRate, setLiveRate] = useState(0);
  const [liveTok, setLiveTok] = useState(0);
  const charIndex = useRef(0);
  const streamStart = useRef(0);

  const run = (text?: string) => {
    const next = (text ?? prompt).trim() || DEFAULT_PROMPT;
    const body = answerFor(next);
    setActivePrompt(next);
    setAnswer(body);
    charIndex.current = 0;
    setLogCount(0);
    setCharCount(0);
    if (reduced()) {
      setLogCount(LOG.length);
      setCharCount(body.length);
      setPhase("done");
      return;
    }
    setPhase("logging");
  };

  // cinematic auto-start the first time the console enters view
  useEffect(() => {
    if (inView && phase === "idle") run(DEFAULT_PROMPT);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView]);

  useEffect(() => {
    if (phase !== "logging") return;
    const ids: number[] = [];
    LOG.forEach((_, i) => ids.push(window.setTimeout(() => setLogCount(i + 1), 240 + i * 250)));
    ids.push(window.setTimeout(() => setPhase("streaming"), 240 + LOG.length * 250));
    return () => ids.forEach((id) => window.clearTimeout(id));
  }, [phase]);

  useEffect(() => {
    if (phase !== "streaming") return;
    streamStart.current = performance.now();
    const total = answer.length;
    const id = window.setInterval(() => {
      charIndex.current = Math.min(total, charIndex.current + 3);
      setCharCount(charIndex.current);
      setLiveTok(charIndex.current);
      const secs = Math.max((performance.now() - streamStart.current) / 1000, 0.05);
      setLiveRate(Math.min(41.2, charIndex.current / secs));
      if (charIndex.current >= total) {
        window.clearInterval(id);
        setPhase("done");
      }
    }, 16);
    return () => window.clearInterval(id);
  }, [phase, answer]);

  const running = phase === "logging" || phase === "streaming";

  return (
    <section id="demo" className="scroll-mt-24 pt-28 pb-24 md:pt-36 md:pb-36">
      <div className="mx-auto max-w-[1440px] px-6 md:px-10 xl:px-16">
        <SectionHead
          index="03"
          label="Playground"
          title={
            <>
              Watch it run, <span className="text-white/55">with the cable pulled.</span>
            </>
          }
          lead="Prompt on the left, telemetry on the right, and everything that left the device: nothing."
        />

        <Reveal delay={120} className="mt-12 md:mt-16">
        <div
          ref={panelRef}
          className="overflow-hidden rounded-[28px] bg-[#0A0A0A]/90 backdrop-blur-xl backdrop-saturate-150"
        >
          {/* window chrome */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-3.5">
            <div className="flex items-center gap-3">
              <span className="flex gap-1.5" aria-hidden="true">
                <span className="h-2 w-2 rounded-full border border-white/30" />
                <span className="h-2 w-2 rounded-full border border-white/30" />
                <span className="h-2 w-2 rounded-full border border-white/30" />
              </span>
              <span className="spec truncate text-white/60">simax core — s-ai-1.3 — Q4_K_M</span>
            </div>
            <div className="flex items-center gap-2.5">
              <span className={`h-1.5 w-1.5 rounded-full bg-white ${running ? "dot" : ""}`} />
              <span className="spec text-white/60">100% on-device</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12">
            {/* conversation */}
            <div className="md:col-span-7 md:p-7 p-5">
              <p className="micro text-white/50">Prompt</p>
              <p className="mt-3 flex gap-2.5 text-[15px] font-light leading-[1.6] text-white/85">
                <span className="text-white/40">›</span>
                {activePrompt}
              </p>

              <div className="mt-7 min-h-[240px] md:min-h-[268px]">
                <p className="micro text-white/50">Response</p>
                <p className="mt-3 whitespace-pre-wrap text-[15px] font-light leading-[1.75] text-white/75">
                  {answer.slice(0, charCount)
                    .split("\n")
                    .map((line, i) => (
                      <span
                        key={i}
                        className={
                          /^\s{2,}\S/.test(line) ? "font-mono text-[13px] text-white/90" : ""
                        }
                      >
                        {line}
                        {"\n"}
                      </span>
                    ))}
                  {phase !== "done" && (
                    <span className="caret ml-0.5 inline-block h-[1.05em] w-[7px] translate-y-[2px] bg-white align-baseline" />
                  )}
                </p>
                {phase === "idle" && (
                  <p className="spec mt-4 text-white/45">Waiting for the runtime…</p>
                )}
              </div>
            </div>

            {/* runtime log */}
            <div className="border-t border-white/10 bg-white/[0.02] p-5 md:col-span-5 md:border-l md:border-t-0 md:p-7">
              <p className="micro text-white/50">Runtime</p>
              <ul className="mt-4 space-y-2.5">
                {LOG.slice(0, logCount).map((line) => (
                  <li
                    key={line}
                    className="fadeup flex items-baseline justify-between gap-4 font-mono text-[11.5px] leading-relaxed tracking-[0.06em] text-white/70"
                    style={{ "--d": "0ms" } as CSSProperties}
                  >
                    <span>{line}</span>
                  </li>
                ))}
                {logCount < LOG.length && (
                  <li className="font-mono text-[11.5px] tracking-[0.06em] text-white/30">
                    {running ? "…" : "idle"}
                  </li>
                )}
              </ul>

              <div className="mt-7 grid grid-cols-3 gap-x-4 gap-y-3 border-t border-white/10 pt-5">
                {[
                  [
                    "First token",
                    phase === "done" ? "0.91 s" : phase === "streaming" ? "0.91 s" : "—",
                  ],
                  [
                    "Throughput",
                    phase === "done"
                      ? "41.2 t/s"
                      : phase === "streaming"
                        ? `${liveRate.toFixed(1)} t/s`
                        : "—",
                  ],
                  ["Egress", phase === "streaming" ? `${liveTok} tok` : "0 B"],
                ].map(([k, v]) => (
                  <div key={k}>
                    <div className="micro text-white/50">{k}</div>
                    <div className="tnum mt-2 font-mono text-[15px] font-light text-white">{v}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* controls */}
          <div className="border-t border-white/10 p-4 md:p-5">
            <div className="mb-3 flex flex-wrap gap-2">
              {PRESETS.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => {
                    setPrompt(p);
                    run(p);
                  }}
                  className="rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-[12.5px] font-light text-white/70 backdrop-blur-xl transition-all duration-300 hover:border-white hover:bg-white hover:text-black"
                >
                  {p}
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                run();
              }}
              className="flex flex-col gap-3 sm:flex-row sm:items-center"
            >
              <div className="flex flex-1 items-center gap-3 rounded-full border border-white/15 bg-white/5 px-5 py-3 backdrop-blur-xl transition-colors focus-within:border-white/40">
                <span className="spec shrink-0 text-white/45">›</span>
                <input
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                      e.preventDefault();
                      run();
                    }
                  }}
                  aria-label="Prompt"
                  placeholder="Ask anything. It never leaves this machine"
                  className="min-w-0 flex-1 bg-transparent text-[16px] font-light text-white placeholder:text-white/40 focus:outline-none"
                />
              </div>
              <div className="flex gap-3">
                <button
                  type="submit"
                  disabled={running}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-white/20 bg-white/10 px-6 py-3 text-[15px] font-light text-white backdrop-blur-xl backdrop-saturate-150 transition-all duration-300 hover:border-white hover:bg-white hover:text-black disabled:cursor-not-allowed disabled:opacity-45 sm:flex-none"
                >
                  <IconPlay size={15} />
                  {running ? "Running…" : "Run"}
                </button>
                <button
                  type="button"
                  onClick={() => run(DEFAULT_PROMPT)}
                  aria-label="Reset session"
                  className="inline-flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white/70 backdrop-blur-xl transition-all duration-300 hover:border-white hover:bg-white hover:text-black"
                >
                  <IconRotate size={15} />
                </button>
              </div>
            </form>


          </div>
        </div>
        </Reveal>
      </div>
    </section>
  );
}
