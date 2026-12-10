import { IconArrowRight, IconCheck, IconPlay } from "../components/icons";
import BrandLockup from "../components/BrandLockup";
import { Reveal, Rule } from "../lib/motion";
import { href } from "../lib/router";

function currentFile() {
  const fallback = "simax-core-2.4.1-x64.exe";
  if (typeof window === "undefined") return fallback;
  const query = window.location.hash.split("?")[1] ?? "";
  return new URLSearchParams(query).get("file") ?? fallback;
}

const STEPS: [string, string, string][] = [
  ["01", "Open the file", "Signed and notarised. Your OS confirms that before it runs."],
  ["02", "Pull a model", "`simax pull s-ai-1.3`. It is 4.6 GB, fetched once and verified against the manifest."],
  ["03", "Run it", "`simax run` and ask it something. The first answer arrives in under a second."],
];

const EDITION = "Basic";

export default function Thanks() {
  const file = currentFile();

  return (
    <section id="thanks" className="pt-28 md:pt-36">
      <div className="mx-auto max-w-[1440px] px-6 md:px-10 xl:px-16">

        <div className="mt-12 grid grid-cols-12 gap-x-10 gap-y-12 md:mt-16">
          <div className="col-span-12 lg:col-span-7">
            <Reveal>
              <BrandLockup className="mb-8 opacity-90" />
            </Reveal>
            <Reveal delay={60}>
              <span className="flex h-16 w-16 items-center justify-center rounded-full border border-white/25 bg-white/10 backdrop-blur-xl md:h-20 md:w-20">
                <IconCheck
                  size={30}
                  strokeWidth={1.25}
                  className="draw text-white"
                  aria-hidden="true"
                />
              </span>
            </Reveal>

            <Reveal delay={90}>
              <h1 className="mt-8 max-w-[14ch] text-[clamp(2.4rem,6.5vw,5.75rem)] font-thin leading-[1] tracking-[-0.045em]">
                Thanks for <span className="text-white/55">downloading.</span>
              </h1>
            </Reveal>

            <Reveal delay={170}>
                  <p className="mt-7 max-w-[48ch] text-[17px] font-light leading-[1.75] text-white/60 md:text-xl">
                    The file is on your machine. Here is where to find it and what to do next.
                  </p>

                  {/* where is the file */}
                  <div className="mt-10 space-y-4">
                    {[
                      {
                        step: "01",
                        label: "Open your Downloads folder",
                        detail: "Windows key → type %USERPROFILE%\\Downloads → Enter",
                        code: "%USERPROFILE%\\Downloads",
                      },
                      {
                        step: "02",
                        label: "Double-click the installer",
                        detail: "SIMAX.AI.Setup.1.3.6.exe — Windows may show a SmartScreen warning, click Run anyway.",
                        code: "SIMAX.AI.Setup.1.3.6.exe",
                      },
                      {
                        step: "03",
                        label: "Follow the setup wizard",
                        detail: "Choose your install path (default: C:\\Program Files\\SIMAX AI) and click Install.",
                        code: "C:\\Program Files\\SIMAX AI",
                      },
                    ].map(({ step, label, detail, code }) => (
                      <div
                        key={step}
                        className="rounded-[18px] bg-[#0A0A0A]/90 p-5 backdrop-blur-md"
                      >
                        <div className="flex items-start gap-4">
                          <span className="spec mt-0.5 shrink-0 text-white/40">{step}</span>
                          <div className="min-w-0">
                            <p className="text-[16px] font-light text-white/90">{label}</p>
                            <p className="mt-1 text-[13px] font-light leading-[1.6] text-white/50">
                              {detail}
                            </p>
                            <code className="mt-2 inline-block max-w-full overflow-x-auto whitespace-nowrap rounded bg-white/5 px-2.5 py-1 font-mono text-[12px] tracking-[0.04em] text-white/70">
                              {code}
                            </code>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
            </Reveal>

            <Reveal delay={240} className="mt-9 flex flex-wrap items-center gap-4">
              <a
                href={href("playground")}
                className="group inline-flex items-center gap-2.5 rounded-full border border-white/20 bg-white/10 px-6 py-3.5 text-[15px] font-light text-white backdrop-blur-xl backdrop-saturate-150 transition-all duration-300 hover:border-white hover:bg-white hover:text-black"
              >
                <IconPlay size={15} />
                Try the playground first
              </a>
              <a
                href={href("index")}
                className="group inline-flex items-center gap-2 text-[15px] font-light text-white/65 transition-colors hover:text-white"
              >
                <span className="border-b border-white/30 pb-0.5 transition-colors group-hover:border-white">
                  All pages
                </span>
                <IconArrowRight
                  size={15}
                  className="transition-transform duration-500 group-hover:translate-x-1"
                />
              </a>
            </Reveal>
          </div>

          {/* receipt */}
          <div className="col-span-12 lg:col-span-5">
            <Reveal delay={120}>
              <div className="rounded-[28px] bg-[#0A0A0A]/90 p-6 backdrop-blur-xl md:p-7">
                <div className="flex items-center justify-between border-b border-white/12 pb-4">
                  <span className="micro text-white/55">Transfer complete</span>
                  <span className="flex items-center gap-2 spec text-white/70">
                    <span className="dot h-1.5 w-1.5 rounded-full bg-white" />
                    Verified
                  </span>
                </div>

                <dl className="mt-5 space-y-3.5">
                  {[
                    ["Edition", `${EDITION} · v1.3.6`],
                    ["File", file],
                    ["Size", "82.5 MB"],
                    ["Signature", "Apple notarised · valid"],
                    ["Saved to", "~/Downloads"],
                  ].map(([k, v]) => (
                    <div
                      key={k}
                      className="flex items-baseline justify-between gap-4 border-b border-white/8 pb-3 last:border-0 last:pb-0"
                    >
                      <dt className="spec shrink-0 text-white/50">{k}</dt>
                      <dd className="spec break-all text-right text-white/85">{v}</dd>
                    </div>
                  ))}
                </dl>

                <p className="spec mt-5 border-t border-white/12 pt-4 leading-[1.9] text-white/50">
                  Keep this page. The same file stays available from the download page.
                </p>
              </div>
            </Reveal>
          </div>
        </div>

        {/* next steps */}
        <div className="mt-16 grid grid-cols-12 gap-x-10 gap-y-8 md:mt-24">
          <div className="col-span-12 md:col-span-3 xl:col-span-2">
            <Reveal>
              <p className="micro text-white/65">
                Next <span className="text-white/35">/</span> three steps
              </p>
            </Reveal>
            <Reveal delay={100} className="mt-5 max-w-[64px]">
              <Rule delay={180} />
            </Reveal>
          </div>

          <div className="col-span-12 md:col-span-9 xl:col-span-10">
            {STEPS.map(([n, title, body], i) => (
              <Reveal key={n} delay={i * 100}>
                <div className="grid grid-cols-12 items-baseline gap-x-6 gap-y-2 border-t border-white/12 py-6 md:py-7">
                  <div className="spec col-span-12 text-white/50 md:col-span-1">{n}</div>
                  <div className="col-span-12 text-[19px] font-light tracking-[-0.01em] md:col-span-4 md:text-[22px]">
                    {title}
                  </div>
                  <p className="col-span-12 max-w-[54ch] text-[15px] font-light leading-[1.7] text-white/60 md:col-span-7">
                    {body}
                  </p>
                </div>
              </Reveal>
            ))}
            <Rule delay={120} />


          </div>
        </div>
      </div>
    </section>
  );
}
